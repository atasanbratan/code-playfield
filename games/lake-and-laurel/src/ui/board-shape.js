// Columns for a wide screen, a phone, and a phone on its side.
export function boardShape(count) {
  const columns = count === 6 ? 3 : count <= 16 ? 4 : count === 20 ? 5 : 6;
  const mobileColumns = count <= 8 ? 2 : count === 12 ? 3 : 4;
  return { columns, mobileColumns, flatColumns: count <= 16 ? count / 2 : count === 20 ? 7 : 8 };
}

// A picture swings into view when its card turns.
export function turnOver(picture) {
  if (document.body.classList.contains("reduced-motion")
    || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  picture.animate([{ transform: "perspective(500px) rotateY(88deg)" }, { transform: "none" }],
    { duration: 210, easing: "cubic-bezier(.2,.8,.3,1.2)" });
}
