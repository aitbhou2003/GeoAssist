import { jest } from "@jest/globals";

const mockInterventionRepo = {
  addNoteToIntervention: jest.fn(),
  claimIntervention: jest.fn(),
  createIntervention: jest.fn(),
  findInterventionById: jest.fn(),
  findInterventionHistory: jest.fn(),
  findInterventions: jest.fn(),
  findNearbyInterventions: jest.fn(),
  hasActiveIntervention: jest.fn(),
  isOpenInterventionWithinRadius: jest.fn(),
  updateInterventionStatus: jest.fn(),
  updateInterventionPriority: jest.fn(),
  existsInterventionByEquipment: jest.fn(),
};

const mockTechnicienRepo = {
  findTechnicienById: jest.fn(),
  findTechnicienLocationById: jest.fn(),
  releaseTechnicienReservation: jest.fn(),
  reserveTechnicienForIntervention: jest.fn(),
};

const mockSecteurRepo = {
  findSecteurById: jest.fn(),
};

const mockSiteRepo = {
  findSiteWithSecteurById: jest.fn(),
  findSiteById: jest.fn(),
};

const mockEquipmentRepo = {
  createEquipment: jest.fn(),
  deleteEquipment: jest.fn(),
  findEquipmentById: jest.fn(),
  findEquipmentByIdForSite: jest.fn(),
  findEquipmentsBySite: jest.fn(),
  updateEquipment: jest.fn(),
};

const mockNotificationService = {
  notifyEligibleTechnicians: jest.fn(),
  notifyUser: jest.fn(),
};

jest.unstable_mockModule("../src/services/notification.service.js", () => mockNotificationService);

jest.unstable_mockModule("../src/repository/intervention.repository.js", () => mockInterventionRepo);
jest.unstable_mockModule("../src/repository/technicien.repository.js", () => mockTechnicienRepo);
jest.unstable_mockModule("../src/repository/secteurs.repository.js", () => mockSecteurRepo);
jest.unstable_mockModule("../src/repository/site.repository.js", () => mockSiteRepo);
jest.unstable_mockModule("../src/repository/equipment.repository.js", () => mockEquipmentRepo);

const {
  acceptInterventionService,
  createInterventionService,
  finishInterventionService,
  getInterventionsService,
  updateInterventionPriorityService,
} = await import("../src/services/intervemtion.service.js");
const { createInterventionSchema } = await import("../src/validators/intervention.validation.js");
const {
  createEquipmentService,
  deleteEquipmentService,
  getEquipmentService,
  updateEquipmentService,
} = await import("../src/services/equipment.service.js");

describe("Intervention Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("1. Une prise en charge valide affecte le technicien et passe le statut à affectee", async () => {
    const techId = "tech123";
    const interventionId = "inter123";

    mockTechnicienRepo.findTechnicienLocationById.mockResolvedValue({
      _id: techId,
      disponible: true,
      location: { type: "Point", coordinates: [0, 0] },
    });
    mockInterventionRepo.isOpenInterventionWithinRadius.mockResolvedValue(true);
    mockTechnicienRepo.reserveTechnicienForIntervention.mockResolvedValue({
      _id: techId,
    });
    mockInterventionRepo.claimIntervention.mockResolvedValue({
      _id: interventionId,
      statut: "affectee",
      technicien: techId,
      historique: [{ statut: "affectee", acteur: techId }],
    });

    const result = await acceptInterventionService(techId, interventionId, 5);

    expect(mockInterventionRepo.claimIntervention).toHaveBeenCalledWith(
      interventionId,
      techId
    );
    expect(result.statut).toBe("affectee");
    expect(result.technicien).toBe(techId);
  });

  test.each([
    {
      name: "technicien indisponible",
      disponible: false,
      reservation: true,
      expectedStatus: 403,
    },
    {
      name: "technicien déjà occupé",
      disponible: true,
      reservation: false,
      expectedStatus: 409,
    },
  ])(
    "2. Un technicien indisponible ou déjà occupé ne peut pas prendre une nouvelle intervention",
    async ({ disponible, reservation, expectedStatus }) => {
      mockTechnicienRepo.findTechnicienLocationById.mockResolvedValue({
        _id: "tech123",
        disponible,
        location: { type: "Point", coordinates: [0, 0] },
      });
      mockInterventionRepo.isOpenInterventionWithinRadius.mockResolvedValue(true);
      mockTechnicienRepo.reserveTechnicienForIntervention.mockResolvedValue(
        reservation ? { _id: "tech123" } : null,
      );

      await expect(
        acceptInterventionService("tech123", "inter123", 5)
      ).rejects.toMatchObject({ statusCode: expectedStatus });

      expect(mockInterventionRepo.claimIntervention).not.toHaveBeenCalled();
    }
  );

  test("3. Le technicien affecté ne peut pas clôturer une intervention encore au statut affectee", async () => {
    const techId = "tech123";
    mockInterventionRepo.findInterventionById.mockResolvedValue({
      _id: "inter123",
      technicien: { toString: () => techId },
      statut: "affectee",
    });

    await expect(
      finishInterventionService(techId, "inter123")
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(mockInterventionRepo.updateInterventionStatus).not.toHaveBeenCalled();
  });

  test("4. Une intervention créée sans priorité reçoit la priorité normale", async () => {
    const clientId = "client123";
    mockSiteRepo.findSiteWithSecteurById.mockResolvedValue({
      _id: "site123",
      client: { toString: () => clientId },
      secteur: { _id: "secteur123" },
      location: { type: "Point", coordinates: [0, 0] },
    });
    mockSecteurRepo.findSecteurById.mockResolvedValue({ actif: true });
    mockInterventionRepo.createIntervention.mockResolvedValue({ priorite: "normal" });

    await createInterventionService(
      { site: "site123", titre: "Panne", description: "Description valide" },
      clientId,
    );

    expect(mockInterventionRepo.createIntervention).toHaveBeenCalledWith(
      expect.objectContaining({ priorite: "normal" }),
    );
  });

  test("5. Joi rejette une priorité inconnue", () => {
    const { error } = createInterventionSchema.validate({
      titre: "Panne",
      description: "Description valide",
      site: "0123456789abcdef01234567",
      priorite: "urgent",
    });

    expect(error).toBeDefined();
  });

  test("6. Le filtre de priorité est transmis au repository", async () => {
    mockInterventionRepo.findInterventions.mockResolvedValue([]);

    await getInterventionsService("client123", "client", { priorite: "high" });

    expect(mockInterventionRepo.findInterventions).toHaveBeenCalledWith({
      client: "client123",
      priorite: "high",
    });
  });

  test("7. Un client ne peut modifier que la priorité de sa propre intervention disponible", async () => {
    const clientId = "client123";
    mockInterventionRepo.findInterventionById.mockResolvedValue({
      client: { toString: () => clientId },
      statut: "a_prendre_en_charge",
      technicien: null,
    });
    mockInterventionRepo.updateInterventionPriority.mockResolvedValue({
      _id: "inter123",
      priorite: "critical",
    });

    const result = await updateInterventionPriorityService(
      clientId,
      "inter123",
      "critical",
    );

    expect(mockInterventionRepo.updateInterventionPriority).toHaveBeenCalledWith(
      "inter123",
      clientId,
      "critical",
      expect.objectContaining({
        responseDeadline: expect.any(Date),
        resolutionDeadline: expect.any(Date),
      }),
    );
    expect(result.priorite).toBe("critical");
  });

  test("8. Un autre client ne peut pas modifier la priorité", async () => {
    mockInterventionRepo.findInterventionById.mockResolvedValue({
      client: { toString: () => "owner123" },
      statut: "a_prendre_en_charge",
      technicien: null,
    });

    await expect(
      updateInterventionPriorityService("client456", "inter123", "high"),
    ).rejects.toMatchObject({ statusCode: 403 });
    expect(mockInterventionRepo.updateInterventionPriority).not.toHaveBeenCalled();
  });

  test("9. Une priorité ne peut plus changer après la prise en charge", async () => {
    mockInterventionRepo.findInterventionById.mockResolvedValue({
      client: { toString: () => "client123" },
      statut: "affectee",
      technicien: "tech123",
    });

    await expect(
      updateInterventionPriorityService("client123", "inter123", "high"),
    ).rejects.toMatchObject({ statusCode: 409 });
    expect(mockInterventionRepo.updateInterventionPriority).not.toHaveBeenCalled();
  });

  test("10. Une intervention refuse un équipement qui n'appartient pas à son site", async () => {
    const clientId = "client123";
    mockSiteRepo.findSiteWithSecteurById.mockResolvedValue({
      _id: "site123",
      client: { toString: () => clientId },
      secteur: { _id: "secteur123" },
      location: { type: "Point", coordinates: [0, 0] },
    });
    mockSecteurRepo.findSecteurById.mockResolvedValue({ actif: true });
    mockEquipmentRepo.findEquipmentByIdForSite.mockResolvedValue(null);

    await expect(
      createInterventionService(
        {
          site: "site123",
          equipement: "equipement987",
          titre: "Panne",
          description: "Description valide",
        },
        clientId,
      ),
    ).rejects.toMatchObject({ statusCode: 400 });
    expect(mockInterventionRepo.createIntervention).not.toHaveBeenCalled();
  });

  test("11. Un client ne peut pas consulter un équipement d'un autre client", async () => {
    mockEquipmentRepo.findEquipmentById.mockResolvedValue({
      _id: "equipment123",
      site: { _id: "site123" },
    });
    mockSiteRepo.findSiteById.mockResolvedValue({
      _id: "site123",
      client: { toString: () => "owner123" },
    });

    await expect(getEquipmentService("equipment123", "client456")).rejects.toMatchObject({
      statusCode: 403,
    });
  });

  test("12. La création d'équipement vérifie le site et définit l'état fonctionnel", async () => {
    const clientId = "client123";
    mockSiteRepo.findSiteById.mockResolvedValue({
      _id: "site123",
      client: { toString: () => clientId },
    });
    mockEquipmentRepo.createEquipment.mockResolvedValue({ etat: "fonctionnel" });

    await createEquipmentService(
      { site: "site123", nom: "Pompe", categorie: "plomberie" },
      clientId,
    );

    expect(mockEquipmentRepo.createEquipment).toHaveBeenCalledWith(
      expect.objectContaining({ site: "site123", etat: "fonctionnel" }),
    );
  });

  test("13. La modification et la suppression restent limitées aux sites du client", async () => {
    const clientId = "client123";
    mockEquipmentRepo.findEquipmentById.mockResolvedValue({
      _id: "equipment123",
      site: { _id: "site123" },
      dateInstallation: null,
      dateFinGarantie: null,
    });
    mockSiteRepo.findSiteById.mockResolvedValue({
      _id: "site123",
      client: { toString: () => clientId },
    });
    mockInterventionRepo.existsInterventionByEquipment.mockResolvedValue(null);
    mockEquipmentRepo.updateEquipment.mockResolvedValue({ _id: "equipment123", etat: "en_panne" });
    mockEquipmentRepo.deleteEquipment.mockResolvedValue({ _id: "equipment123" });

    await updateEquipmentService("equipment123", { etat: "en_panne" }, clientId);
    await deleteEquipmentService("equipment123", clientId);

    expect(mockEquipmentRepo.updateEquipment).toHaveBeenCalledWith("equipment123", { etat: "en_panne" });
    expect(mockEquipmentRepo.deleteEquipment).toHaveBeenCalledWith("equipment123");
  });
});
