import { jest } from "@jest/globals";

const mockInterventionModel = {
  aggregate: jest.fn(),
};

jest.unstable_mockModule("../src/models/intervention.model.js", () => ({
  default: mockInterventionModel,
}));

const { findNearbyInterventions } = await import(
  "../src/repository/intervention.repository.js"
);
const { NEARBY_PRIORITY_BONUS_KM } = await import(
  "../src/config/interventionPriority.js"
);

describe("Nearby intervention priority ordering", () => {
  beforeEach(() => jest.clearAllMocks());

  test("applies the priority filter and configurable distance score before limiting results", async () => {
    mockInterventionModel.aggregate.mockResolvedValue([]);
    const location = { type: "Point", coordinates: [-7.95, 31.63] };

    await findNearbyInterventions(location, 10, "critical");

    const pipeline = mockInterventionModel.aggregate.mock.calls[0][0];
    const geoNear = pipeline.find((stage) => stage.$geoNear)?.$geoNear;
    const prioritySort = pipeline.find((stage) => stage.$sort)?.$sort;
    const score = pipeline.find((stage) => stage.$addFields)?.$addFields.priorityAdjustedDistance;
    const criticalBranch = score.$subtract[1].$multiply[0].$switch.branches.find(
      (branch) => branch.case.$eq[1] === "critical",
    );

    expect(geoNear.query).toEqual({ statut: "a_prendre_en_charge", priorite: "critical" });
    expect(criticalBranch.then).toBe(3);
    expect(score.$subtract[1].$multiply[1]).toBe(NEARBY_PRIORITY_BONUS_KM);
    expect(prioritySort).toEqual({ priorityAdjustedDistance: 1, distance: 1 });
    expect(pipeline.findIndex((stage) => stage.$limit)).toBeGreaterThan(
      pipeline.findIndex((stage) => stage.$sort),
    );
  });
});
