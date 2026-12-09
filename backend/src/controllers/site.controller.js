import { createSiteService, updateSiteService } from "../services/site.service.js";
import { getSitesByClient } from "../services/site.service.js";

export async function getMySites(req, res, next) {
  try {
    const id = req.user.userId;
    console.log(id);
    

    const sites = await getSitesByClient(id);
    console.log(sites);
    

    return res.status(200).json({
      success: true,
      messages: "sites recupirer avec success",
      data: sites,
    });
  } catch (error) {
    next(error);
  }
}

export async function createMySite(req, res, next) {
  try {
    const clientId = req.user.userId;    

    const site = await createSiteService(req.body, clientId);

    return res.status(201).json({
      success: true,
      message: "Site créé avec succès",
      data: site,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateMySite(req, res, next) {
  try {
    const id = req.params.id;
    const clientId = req.user.userId;

    const site = await updateSiteService(
      id,
      clientId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Site modifié avec succès",
      data: site,
    });
  } catch (error) {
    next(error);
  }
}
