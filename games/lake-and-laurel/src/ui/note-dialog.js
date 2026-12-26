import { faceUrl, nameOf } from "../model/catalog.js";
import { NOTES } from "../model/notes.js";

// One illustration, one sentence. Used by the daily gift and the album.
export function showNote(face, footer = "") {
  const dialog = document.getElementById("note-dialog");
  dialog.querySelector("img").src = faceUrl(face);
  dialog.querySelector("h2").textContent = nameOf(face);
  dialog.querySelector(".note-text").textContent = NOTES[face];
  dialog.querySelector(".note-foot").textContent = footer;
  dialog.showModal();
}

export function setupNote() {
  const dialog = document.getElementById("note-dialog");
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
}
