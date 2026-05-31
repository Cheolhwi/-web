import { Link } from "react-router-dom";

type ImageCardProps = {
  title: string;
  imageSrc: string | null;
  to?: string;
  caption?: string;
  onClick?: () => void;
};

export function ImageCard({ title, imageSrc, to, caption, onClick }: ImageCardProps) {
  const cardBody = (
    <>
      <div className="image-card__media">
        {imageSrc ? <img src={imageSrc} alt={title} loading="lazy" /> : <div className="image-card__placeholder" />}
      </div>
      <div className="image-card__body">
        <h3>{title}</h3>
        {caption ? <p>{caption}</p> : null}
      </div>
    </>
  );

  if (to) {
    return (
      <Link className="image-card" to={to}>
        {cardBody}
      </Link>
    );
  }

  return (
    <button type="button" className="image-card image-card--button" onClick={onClick}>
      {cardBody}
    </button>
  );
}
