import Swal from "sweetalert2";

const toast = (icon: "error" | "info", text: string, timer: number): void => {
  Swal.fire({
    icon,
    text,
    timer,
    toast: true,
    position: "bottom-end",
    showConfirmButton: false,
    timerProgressBar: true,
    customClass: { popup: "swal2-game-toast" },
  });
};

export const showError = (message: string = "Invalid Operation!"): void =>
  toast("error", message, 3000);

export const showInfo = (message: string): void => toast("info", message, 5000);

export const showWonPopup = (restart: () => void, moves?: number): void => {
  Swal.fire({
    title: "You won",
    html: `
      <p class="swal2-win-line">All eight King-to-Ace runs are complete${
        moves ? ` in <strong>${moves}</strong> moves` : ""
      }.</p>
      <div class="swal2-win-cards" aria-hidden="true">
        ${Array.from({ length: 8 }, (_, i) => `<span style="--i:${i}"></span>`).join("")}
      </div>
    `,
    showCancelButton: true,
    confirmButtonText: "Play again",
    cancelButtonText: "Close",
    showCloseButton: true,
    allowOutsideClick: false,
    customClass: {
      popup: "swal2-custom-popup",
      title: "swal2-custom-title",
      htmlContainer: "swal2-custom-html",
    },
  }).then((result) => {
    if (result.isConfirmed) {
      restart();
    }
  });
};
