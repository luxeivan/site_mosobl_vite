import React from "react";

export default function TopImage({ image, title, more = undefined, paddingTop = undefined, paddingBottom = undefined }) {
  if (image) {
    return (
      <section className="first-screen-inner">
        <picture className="first-screen-inner__bg-image">
          {/* <source srcSet={img37550ba6c53ac1236dc634e6c4f22cc1} type="image/webp" />
                  <source srcset="/upload/iblock/375/37550ba6c53ac1236dc634e6c4f22cc1.jpg" type="image/jpeg" /> */}
          <img src={image} alt="" />
        </picture>
        <div className="container">
          <div className="first-screen-inner__container" style={{ paddingTop, paddingBottom }}>
            <div className="first-screen-inner__wrapper">
              <div className="first-screen-inner__down">
                <h1 className="title-page">{title}</h1>
              </div>
              {more}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Нет картинки — но заголовок страницы всё равно нужен: без него у страницы
  // не было <h1> вообще (ни для скринридера, ни для поисковика).
  return (
    <section className="first-screen-inner first-screen-inner--plain">
      <div className="container">
        <div className="first-screen-inner__container">
          <div className="first-screen-inner__wrapper">
            <div className="first-screen-inner__down">
              {title && title.trim() ? (
                <h1 className="title-page">{title}</h1>
              ) : null}
            </div>
            {more}
          </div>
        </div>
      </div>
    </section>
  );
}

