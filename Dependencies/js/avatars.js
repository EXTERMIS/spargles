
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
];

window.SPARGLES_ADMIN_AVATARS = [
  "MrMb.png",
  "BOB.jpg",
  "BEAT.jpg",
  "violager.png",
  "murphy.png",
];

window.sparglesAvatar = (el, user, name) => {
  const file = user && user.user_metadata && user.user_metadata.avatar;
  if (![...(window.SPARGLES_AVATARS || []), ...(window.SPARGLES_ADMIN_AVATARS || [])].includes(file)) {
    el.textContent = name.charAt(0).toUpperCase();
    return;
  }
  const img = document.createElement("img");
  img.src = "/Assets/profile-images/" + encodeURIComponent(file);
  img.alt = "";
  img.style.cssText = "width:100%;height:100%;border-radius:50%;object-fit:cover";
  el.replaceChildren(img);
};
