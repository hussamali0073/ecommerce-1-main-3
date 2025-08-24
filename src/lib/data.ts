interface Bank {
  id: number;
  name: string;
  prefixes: {
    type: string;
    level: string;
    prefix: string;
    country: string;
    brand: string;
  }[];
}

export const banks: Bank[] = [
  {
    id: 1,
    name: "Ahli United Bank [AUB]",
    prefixes: [
      {
        level: "PLATINUM",
        prefix: "532674",
        type: "DEBIT",
        country: "KUWAIT",
        brand: "MASTERCARD",
      },
      {
        level: "STANDARD",
        prefix: "537016",
        type: "DEBIT",
        country: "KUWAIT",
        brand: "MASTERCARD",
      },
      {
        level: "PLATINUM",
        prefix: "532749",
        type: "DEBIT",
        country: "KUWAIT",
        brand: "MASTERCARD",
      },
      {
        level: "STANDARD",
        prefix: "559459",
        type: "DEBIT",
        country: "KUWAIT",
        brand: "MASTERCARD",
      },
      {
        level: "WORLD ELITE",
        prefix: "541350",
        type: "DEBIT",
        country: "KUWAIT",
        brand: "MASTERCARD",
      },
      {
        level: "BUSINESS",
        prefix: "525528",
        type: "DEBIT",
        country: "KUWAIT",
        brand: "MASTERCARD",
      },
      {
        level: "CLASSIC",
        prefix: "457778",
        type: "DEBIT",
        country: "KUWAIT",
        brand: "VISA",
      },
    ],
  },
  {
    id: 2,
    name: "Al Ahli Bank of Kuwait [ABK]",
    prefixes: [
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "SIGNATURE",
        prefix: "403622",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "CLASSIC",
        prefix: "423826",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "PLATINUM",
        prefix: "428628",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 3,
    name: "Al Rajhi Bank [RAJHI]",
    prefixes: [
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "CLASSIC",
        prefix: "458838",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 4,
    name: "Bank of Bahrain Kuwait [BBK]",
    prefixes: [
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "CLASSIC",
        prefix: "418056",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "UNKNOWN",
        prefix: "588790",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 5,
    name: "Boubyan Bank [Boubyan]",
    prefixes: [
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "PLATINUM",
        prefix: "490456",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "PREPAID CLASSIC",
        prefix: "404919",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "UNKNOWN",
        prefix: "450605",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "REWARDS",
        prefix: "426058",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "REWARDS",
        prefix: "431199",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "REWARDS",
        prefix: "470350",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "INFINITE",
        prefix: "490455",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 6,
    name: "Burgan Bank [Burgan]",
    prefixes: [
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "CLASSIC",
        prefix: "415254",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "INFINITE",
        prefix: "450238",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "BUSINESS",
        prefix: "403583",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "SIGNATURE",
        prefix: "468564",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "PREPAID CLASSIC",
        prefix: "402978",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "PREPAID",
        prefix: "540759",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "PLATINUM",
        prefix: "492190",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 7,
    name: "Commercial Bank of Kuwait [CBK]",
    prefixes: [
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "STANDARD",
        prefix: "537015",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "STANDARD",
        prefix: "521175",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "PLATINUM",
        prefix: "532672",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "STANDARD",
        prefix: "516334",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 8,
    name: "Doha Bank [Doha]",
    prefixes: [
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "CLASSIC",
        prefix: "419252",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 9,
    name: "Gulf Bank of Kuwait [GBK]",
    prefixes: [
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "WORLD",
        prefix: "559475",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "STANDARD",
        prefix: "531470",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "PLATINUM",
        prefix: "531644",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "STANDARD",
        prefix: "531329",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "STANDARD",
        prefix: "517419",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "BUSINESS",
        prefix: "517458",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "BUSINESS",
        prefix: "526206",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "STANDARD",
        prefix: "531471",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 10,
    name: "KFH [TAM]",
    prefixes: [
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "INFINITE/PLATINUM",
        prefix: "45077848",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "INFINITE/PLATINUM",
        prefix: "45077849",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 11,
    name: "Kuwait Finance House [KFH]",
    prefixes: [
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "STANDARD",
        prefix: "537016",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "PLATINUM",
        prefix: "532674",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "INFINITE/PLATINUM",
        prefix: "450778",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "BUSINESS",
        prefix: "485602",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 12,
    name: "Kuwait International Bank [KIB]",
    prefixes: [
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "CLASSIC",
        prefix: "409054",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "INFINITE",
        prefix: "406464",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 13,
    name: "National Bank of Kuwait [NBK]",
    prefixes: [
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "PLATINUM",
        prefix: "464452",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "UNKNOWN",
        prefix: "589160",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 14,
    name: "NBK [Weyay]",
    prefixes: [
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "PLATINUM",
        prefix: "543363",
        type: "DEBIT",
      },
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "PLATINUM",
        prefix: "46445250",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 15,
    name: "Qatar National Bank [QNB]",
    prefixes: [
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "PLATINUM",
        prefix: "521020",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "STANDARD",
        prefix: "524745",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 16,
    name: "Union National Bank [UNB]",
    prefixes: [
      {
        brand: "VISA",
        country: "KUWAIT",
        level: "CLASSIC",
        prefix: "457778",
        type: "DEBIT",
      },
    ],
  },
  {
    id: 17,
    name: "Warba Bank [Warba]",
    prefixes: [
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "WORLD ELITE",
        prefix: "541350",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "PLATINUM",
        prefix: "532749",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "STANDARD",
        prefix: "559459",
        type: "DEBIT",
      },
      {
        brand: "MASTERCARD",
        country: "KUWAIT",
        level: "BUSINESS",
        prefix: "525528",
        type: "DEBIT",
      },
    ],
  },
];
