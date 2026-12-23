/* Profile pictures people can pick from. There are no uploads.
   To add one: put the image in Assets/profile-images/ and add its exact file name to this list. */
window.SPARGLES_AVATARS = [
  "planet.svg",
  "star.svg",
  "moon.svg",
  "rocket.svg",
  "cat.svg",
  "dog.svg",
  "fox.svg",
  "frog.svg",
  "panda.svg",
  "owl.svg",
  "penguin.svg",
  "ghost.svg",
  "robot.svg",
  "alien.svg",
  "slime.svg",
  "mushroom.svg",
  "cactus.svg",
  "comet.svg",
  "sunset.svg",
  "mountain.svg",
  "murphy.png",
  "MrMb.png",
  "Mascot-Glow.png",
];

/* Shows the user's picture inside el, or the first letter of their name if they have none.
   Only names in the list above are ever loaded, so a made-up value can't point somewhere else. */
window.sparglesAvatar = (el, user, name) => {
  const file = user && user.user_metadata && user.user_metadata.avatar;
  if (!(window.SPARGLES_AVATARS || []).includes(file)) {
    el.textContent = name.charAt(0).toUpperCase();
    return;
  }
  const img = document.createElement("img");
  img.src = "/Assets/profile-images/" + encodeURIComponent(file);
  img.alt = "";
  img.style.cssText = "width:100%;height:100%;border-radius:50%;object-fit:cover";
  el.replaceChildren(img);
};
