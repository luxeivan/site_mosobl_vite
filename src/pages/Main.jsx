import React, { useEffect, useState } from "react";
import { addressServer } from "../config";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { strapiGet } from "../api/client";

export default function Main() {
  const [publication, setPublication] = useState([]);
  useEffect(() => {
    strapiGet(`/api/main-page-menus?populate=*`)
      .then((data) => setPublication(data.data))
      .catch((err) => {
        console.error(err);
        setPublication([]);
      });
  }, []);
  return (
    <>
      <motion.main
        className="page-grid__content"
       
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      >
        <section className="grid-posts" style={{ position: "relative" }}>
          <div className="container">
            <div className="grid-posts__wrapper">
              {publication &&
                publication.map((item) => (
                  <div className="post-block" key={item.id}>
                    {item.url && item.url.includes("http") ? (
                      <a className="post-block__wrapper" href={item.url}>
                        <picture className="post-block__image-hover">
                          <source
                            srcSet={addressServer + item.image.url}
                            type="image/webp"
                          />
                          <img
                            src={addressServer + item.image.url}
                            alt="ПЛАНОВЫЕ ОТКЛЮЧЕНИЯ"
                            loading="lazy"
                            decoding="async"
                          />
                        </picture>
                        <div className="post-block__wrap-img">
                          <img
                            className="post-block__img"
                            src={addressServer + item.pic.url}
                            alt={item.title || ""}
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                        <div className="post-block__wrap-text">
                          <div className="post-block__up">
                            <h4 className="post-block__caption">
                              {item.title}
                            </h4>
                          </div>
                          <div className="post-block__down">
                            <p className="post-block__text">
                              {item.description}
                            </p>
                            <button className="block-btn">
                              <span className="block-btn__text">Смотреть</span>
                              <div className="block-btn__wrap-svg">
                                <svg className="block-btn__arrow">
                                  <use href="/local/templates/vg/assets/img/arrow-link.svg#arrow-link"></use>
                                </svg>
                              </div>
                            </button>
                          </div>
                        </div>
                      </a>
                    ) : (
                      <Link className="post-block__wrapper" to={item.url}>
                        <picture className="post-block__image-hover">
                          <source
                            srcSet={addressServer + item.image.url}
                            type="image/webp"
                          />
                          <img
                            src={addressServer + item.image.url}
                            alt="ПЛАНОВЫЕ ОТКЛЮЧЕНИЯ"
                            loading="lazy"
                            decoding="async"
                          />
                        </picture>
                        <div className="post-block__wrap-img">
                          <img
                            className="post-block__img"
                            src={addressServer + item.pic.url}
                            alt={item.title || ""}
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                        <div className="post-block__wrap-text">
                          <div className="post-block__up">
                            <h4 className="post-block__caption">
                              {item.title}
                            </h4>
                          </div>
                          <div className="post-block__down">
                            <p className="post-block__text">
                              {item.description}
                            </p>
                            <button className="block-btn">
                              <span className="block-btn__text">Смотреть</span>
                              <div className="block-btn__wrap-svg">
                                <svg className="block-btn__arrow">
                                  <use href="/local/templates/vg/assets/img/arrow-link.svg#arrow-link"></use>
                                </svg>
                              </div>
                            </button>
                          </div>
                        </div>
                      </Link>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </section>
      </motion.main>
    </>
  );
}
