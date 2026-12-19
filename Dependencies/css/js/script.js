document.addEventListener("dragstart", (event) => {
      if (event.target.tagName === "IMG") event.preventDefault();
    });

const imageViewer = document.getElementById("imageViewer");
    const imageViewerPhoto = document.getElementById("imageViewerPhoto");
    const imageViewerClose = imageViewer.querySelector(".image-viewer-close");
    let previouslyFocused = null;

    document.querySelectorAll(".archive-shot-image img").forEach((image) => {
      image.addEventListener("click", () => {
        previouslyFocused = document.activeElement;
        imageViewerPhoto.src = image.currentSrc || image.src;
        imageViewerPhoto.alt = image.alt || "Full-size screenshot";
        imageViewer.classList.add("is-open");
        document.body.style.overflow = "hidden";
        imageViewer.focus();
      });
    });

    function closeImageViewer() {
      imageViewer.classList.remove("is-open");
      imageViewerPhoto.removeAttribute("src");
      document.body.style.overflow = "";
      if (previouslyFocused) previouslyFocused.focus();
    }

    imageViewer.addEventListener("click", (event) => {
      if (event.target === imageViewer || event.target === imageViewerClose || event.target === imageViewerPhoto) {
        closeImageViewer();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (imageViewer.classList.contains("is-open") && event.key === "Escape") closeImageViewer();
    });
