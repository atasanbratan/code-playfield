import { $, t } from "../locale.js";
import { inviteLink, parseInvite } from "../../../../shared/rooms/invites.js";

async function displayCode(invite) {
  const link = inviteLink(invite);
  $("invite-code").textContent = invite.code;
  $("invite-link").value = link;
  $("invite-link").setAttribute("aria-label", t("inviteLink"));
  $("invite-qr").hidden = true;
  $("send-link").hidden = !navigator.share;
  $("copy-link").textContent = t("copy");
  const { default: qr } = await import("../../../../shared/vendor/qrcode-2.0.4/qrcode.js");
  const image = qr(0, "M");
  image.addData(link);
  image.make();
  if ($("invite-link").value !== link) return;
  $("invite-qr").src = image.createDataURL(5);
  $("invite-qr").hidden = false;
}

export function setupDialog(actions) {
  let role, showingInvite;
  const dialog = $("room");
  function show(nextRole, sharing) {
    role = nextRole;
    showingInvite = sharing;
    const player = role === "play";
    $("dismiss").setAttribute("aria-label", t("close"));
    $("room-title").textContent = sharing
      ? t(player ? "playerInvite" : "viewerInvite") : t(player ? "online" : "watch");
    $("room-setup").hidden = sharing;
    $("name-label").hidden = !player;
    $("host-options").hidden = !player;
    $("code-label").textContent = t(player ? "playerCode" : "viewerCode");
    $("room-code").value = "";
    $("invite").hidden = $("room-retry").hidden = $("stop-sharing").hidden = true;
    $("switch-invite").hidden = !sharing || !actions.isOnline();
    $("switch-invite").textContent = t(player ? "viewerInvite" : "playerInvite");
    $("room-status").textContent = "";
    if (!dialog.open) dialog.showModal();
    if (!sharing && !player) $("room-code").focus();
  }
  function refresh() {
    if (!dialog.open || !showingInvite) return;
    const room = actions.get(role);
    const ready = room?.status === "ready";
    $("invite").hidden = !ready;
    $("stop-sharing").hidden = role !== "watch";
    $("room-retry").hidden = room?.status !== "failed";
    if (!ready) {
      $("room-status").textContent = t(room?.status ?? "connecting");
      return;
    }
    const label = role === "watch" ? t("viewers") + " · " + room.count : t(room.count ? "connected" : "waiting");
    $("room-status").textContent = label + " · " + t("hostNote");
    if ($("invite-code").textContent !== room.invite.code) void displayCode(room.invite);
  }
  $("online").onclick = () => actions.setup("play");
  $("watch").onclick = () => actions.setup("watch");
  $("dismiss").onclick = () => dialog.close();
  dialog.onclose = () => { if (!showingInvite) actions.cancel(); };
  $("create-room").onclick = () => actions.create($("room-variant").value, $("room-side").value);
  $("join-form").onsubmit = event => {
    event.preventDefault();
    const invite = parseInvite(role, $("room-code").value);
    if (invite) actions.join(invite);
    else $("room-status").textContent = t("invalidCode");
  };
  $("switch-invite").onclick = () => actions.share(role === "play" ? "watch" : "play");
  $("room-retry").onclick = () => actions.share(role, true);
  $("stop-sharing").onclick = actions.stop;
  $("invite-link").onclick = event => event.target.select();
  $("copy-link").onclick = async () => {
    try {
      await navigator.clipboard.writeText($("invite-link").value);
      $("copy-link").textContent = t("copied");
    } catch {
      $("invite-link").focus();
      $("invite-link").select();
    }
  };
  $("send-link").onclick = () => navigator.share({ url: $("invite-link").value }).catch(() => {});
  return { show, refresh };
}
