import type { CascadeOption } from "@tibeb-ui/forms";

const places = (names: string[]): CascadeOption[] =>
  names.map((name) => ({ value: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), label: name }));

/** A sample of Ethiopian regions, zones and woredas or sub-cities. Not a complete list. */
export const regions: CascadeOption[] = [
  {
    value: "addis-ababa",
    label: "Addis Ababa",
    keywords: ["አዲስ አበባ", "Finfinne"],
    children: places([
      "Addis Ketema",
      "Akaki Kaliti",
      "Arada",
      "Bole",
      "Gullele",
      "Kirkos",
      "Kolfe Keranio",
      "Lemi Kura",
      "Lideta",
      "Nifas Silk-Lafto",
      "Yeka",
    ]),
  },
  {
    value: "amhara",
    label: "Amhara",
    keywords: ["አማራ"],
    children: [
      {
        value: "bahir-dar",
        label: "Bahir Dar Special Zone",
        keywords: ["ባሕር ዳር"],
        children: places(["Belay Zeleke", "Dagmawi Minilik", "Fasilo", "Gish Abay", "Tana"]),
      },
      {
        value: "central-gondar",
        label: "Central Gondar",
        keywords: ["ጎንደር"],
        children: places(["Gondar Zuria", "Dembiya", "Wegera", "Chilga"]),
      },
      {
        value: "north-wollo",
        label: "North Wollo",
        children: places(["Lalibela", "Woldia", "Kobo", "Gubalafto"]),
      },
      {
        value: "west-gojjam",
        label: "West Gojjam",
        children: places(["Bure", "Finote Selam", "Dangila"]),
      },
    ],
  },
  {
    value: "oromia",
    label: "Oromia",
    keywords: ["ኦሮሚያ"],
    children: [
      {
        value: "east-shewa",
        label: "East Shewa",
        children: places(["Adama", "Bishoftu", "Mojo", "Ziway Dugda"]),
      },
      {
        value: "jimma",
        label: "Jimma",
        children: places(["Jimma Town", "Seka Chekorsa", "Agaro"]),
      },
      { value: "west-arsi", label: "West Arsi", children: places(["Shashamane", "Kofele"]) },
    ],
  },
  {
    value: "sidama",
    label: "Sidama",
    keywords: ["ሲዳማ"],
    children: [
      {
        value: "hawassa",
        label: "Hawassa City",
        children: places(["Tabor", "Menaharia", "Misrak", "Hayk Dar"]),
      },
    ],
  },
  { value: "dire-dawa", label: "Dire Dawa", keywords: ["ድሬ ዳዋ"] },
  { value: "harari", label: "Harari", keywords: ["ሐረሪ", "Harar"] },
];
