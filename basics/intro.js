const catalogName = "Майстерня цифрової графіки";

function durationLabel(minutes) {
  return minutes <= 15 ? "Швидка вправа" : "Практичне заняття";
}

console.log(catalogName);
for (const minutes of [15, 16]) {
  console.log(minutes, "хв —", durationLabel(minutes));
}
