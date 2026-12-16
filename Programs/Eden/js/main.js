document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("img").forEach((image) => {
        if (image.closest(".image-viewer")) {
            return;
        }

        const hideIfMissing = () => {
            if (!image.naturalWidth) {
                image.hidden = true;
            }
        };

        if (image.complete) {
            hideIfMissing();
        } else {
            image.addEventListener("error", hideIfMissing, { once: true });
        }
    });

    const versionSelect = document.getElementById("eden-version-select");
    const downloadButton = document.getElementById("eden-download-btn");
    const versionLabel = document.getElementById("eden-version-label");
    const yearLabel = document.getElementById("year");
    const imageViewer = document.getElementById("image-viewer");
    const viewerImage = imageViewer?.querySelector("img");
    const viewerClose = imageViewer?.querySelector(".image-viewer-close");

    if (yearLabel) {
        yearLabel.textContent = String(new Date().getFullYear());
    }

    document.querySelectorAll(".feature-image-button").forEach((button) => {
        button.addEventListener("click", () => {
            const thumbnail = button.querySelector("img");
            if (!imageViewer || !viewerImage || !thumbnail) {
                return;
            }

            viewerImage.src = button.dataset.fullsize || thumbnail.src;
            viewerImage.alt = thumbnail.alt;
            imageViewer.showModal();
        });
    });

    viewerClose?.addEventListener("click", () => imageViewer?.close());
    imageViewer?.addEventListener("click", (event) => {
        if (event.target === imageViewer) {
            imageViewer.close();
        }
    });

    if (!versionSelect || !downloadButton || !versionLabel) {
        return;
    }

    const updateVersion = () => {
        const selected = versionSelect.selectedOptions[0];
        if (!selected) {
            return;
        }

        versionLabel.textContent = selected.value;
        if (selected.dataset.url) {
            downloadButton.href = selected.dataset.url;
        }
    };

    versionSelect.addEventListener("change", updateVersion);
    updateVersion();
});
