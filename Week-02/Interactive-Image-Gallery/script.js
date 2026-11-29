const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
const lightbox = document.querySelector(".lightbox");
const lightboxImage = document.querySelector(".lightbox-image");
const lightboxCaption = document.querySelector(".lightbox-caption");
const closeButton = document.querySelector(".lightbox-close");
const previousButton = document.querySelector(".lightbox-previous");
const nextButton = document.querySelector(".lightbox-next");
let activeIndex = 0;

function showImage(index) {
  activeIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[activeIndex];
  const thumbnail = item.querySelector("img");

  lightboxImage.src = item.dataset.full;
  lightboxImage.alt = thumbnail.alt;
  lightboxCaption.textContent = item.dataset.caption;
}

galleryItems.forEach((item, index) => {
  item.addEventListener("click", () => {
    showImage(index);
    lightbox.showModal();
  });
});

closeButton.addEventListener("click", () => lightbox.close());
previousButton.addEventListener("click", () => showImage(activeIndex - 1));
nextButton.addEventListener("click", () => showImage(activeIndex + 1));

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    lightbox.close();
  }
});

lightbox.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    lightbox.close();
  } else if (event.key === "ArrowLeft") {
    showImage(activeIndex - 1);
  } else if (event.key === "ArrowRight") {
    showImage(activeIndex + 1);
  }
});
