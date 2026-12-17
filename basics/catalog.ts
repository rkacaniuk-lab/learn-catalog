type Resource = {
  id: number;
  title: string;
  minutes: number;
};

const resources: Resource[] = [
  { id: 1, title: "Палітра кольорів", minutes: 10 },
  { id: 2, title: "Маски шарів у GIMP", minutes: 20 },
  { id: 3, title: "Створення векторної іконки", minutes: 30 },
];

function selectResources(items: Resource[], limit: number): Resource[] {
  return items.filter(item => item.minutes <= limit);
}

for (const limit of [20, 0]) {
  const selected = selectResources(resources, limit);
  console.log("Межа (хв):", limit);
  console.log(selected);
  console.log("Кількість:", selected.length);
}
