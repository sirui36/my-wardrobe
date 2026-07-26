import './ClothCard.css';

export default function ClothCard({ cloth, onClick }) {
  return (
    <div className="cloth-card" onClick={() => onClick?.(cloth)}>
      <div className="cloth-card-img">
        <img src={cloth.photo} alt="" />
      </div>
      <div className="cloth-card-info">
        <span className="cloth-card-tag">{cloth.category}</span>
        <span className="cloth-card-tag">{cloth.material}</span>
      </div>
    </div>
  );
}
