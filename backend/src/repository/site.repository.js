  import Site from "../models/site.model.js";

  export async function findSitesByClient(clientId) {
    return await Site.find({ client: clientId })
      .populate("secteur", "code libelle actif")
      .sort({ createdAt: -1 });
  }

  export async function createSite(siteData) {
    const site = await Site.create(siteData);

    return await site.populate("secteur", "code libelle actif");
  }

  export async function findSiteById(id) {
    return await Site.findById(id);
  }

  export async function updateSite(id, siteData) {
    return await Site.findByIdAndUpdate(
      id,
      { $set: siteData },
      {
        new: true,
        runValidators: true,
      },
    ).populate("secteur", "code libelle actif");
  }

  export async function findSiteWithSecteurById(id) {
    return await Site.findById(id).populate(
      "secteur",
      "code libelle actif",
    );
  }
