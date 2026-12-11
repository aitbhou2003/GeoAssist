
export default function SiteList({ sites }) {
  if (sites.length === 0) {
    return (
      <div className="alert alert-info">
        Vous n'avez pas encore enregistré de site.
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle">
        <thead className="table-light">
          <tr>
            <th>Nom</th>
            <th>Adresse</th>
            <th>Secteur</th>
            <th>Coordonnées</th>
          </tr>
        </thead>

        <tbody>
          {sites.map((site) => (
            <tr key={site._id}>
              <td>{site.nom}</td>
              <td>{site.adresse}</td>
              <td>{site.secteur?.libelle || "Non disponible"}</td>
              <td>
                {site.location?.coordinates
                  ? site.location.coordinates.join(", ")
                  : "Non disponible"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
