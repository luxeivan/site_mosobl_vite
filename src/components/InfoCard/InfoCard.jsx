/**
 * Карточка-баннер: фото на всю ширину с затемнением и заголовок поверх.
 * Классы остались старыми (`.block-info__*` из `App.css`), потому что на них
 * завязаны и сетка под карточкой (`.block-info__grid`), и медиа-запросы.
 * Задача компонента — не дать разъехаться шести копиям одной разметки.
 */
export default function InfoCard({ image, title, alt = "", width = 1336, height = 480 }) {
  return (
    <div className="block-info__up">
      <div className="block-info__wrap-img">
        {/* `<picture>` нужен: затемнение и скругление нарисованы на
            `.block-info__wrap-img picture` / `picture::before` */}
        <picture>
          <img
            className="positions-post__img"
            src={image}
            alt={alt}
            title={alt || undefined}
            loading="lazy"
            decoding="async"
            width={width}
            height={height}
          />
        </picture>
      </div>
      <div className="block-info__wrap-text">
        <h3 className="block-info__caption">{title}</h3>
      </div>
    </div>
  );
}
