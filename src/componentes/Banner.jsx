import React, { useState, useEffect } from 'react';
import './banner.scss';

/**
 * Slider de banners con fundido.
 *
 * images       → imágenes para pantallas grandes (obligatorio)
 * mobileImages → (opcional) versión de cada banner para celular, en el MISMO orden que images.
 *                Si falta alguna, ese banner usa la imagen normal también en el celular.
 */
export default function Banner({ images = [], mobileImages = [], alt = '' }) {
  const [index, setIndex] = useState(0);
  const total = images.length;

  useEffect(() => {
    if (total > 1) {
      const interval = setInterval(() => {
        setIndex((i) => (i + 1) % total);
      }, 4000); // cambia cada 4 segundos
      return () => clearInterval(interval);
    }
  }, [total]);

  if (!total) return null;

  return (
    <div className="site-banner">
      {images.map((src, i) => (
        <picture
          key={`${src}-${i}`}
          className={`site-banner__slide ${i === index ? 'active' : ''}`}
          aria-hidden={i !== index}
        >
          {mobileImages[i] && (
            <source media="(max-width: 768px)" srcSet={mobileImages[i]} />
          )}
          <img src={src} alt={alt} className="site-banner__img" />
        </picture>
      ))}
    </div>
  );
}