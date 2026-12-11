
export default function SecteurList({ secteurs }) {
  if (secteurs.length === 0) {
    return (
      <div className="alert alert-info">
        Aucun secteur actif disponible.
      </div>
    );
  }

  return (
    <div className="row g-3">
      {secteurs.map((secteur) => (
        <div className="col-md-4" key={secteur._id}>
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">
                {secteur.libelle}
              </h5>

              <p className="card-text text-muted mb-0">
                Code : {secteur.code}
              </p>

              <span className="badge bg-success mt-3">
                Actif
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
