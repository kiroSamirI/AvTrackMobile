type Airline = {
  pk: string;
  name: string;
  name_en: string;
  name_fr: string;
  iata_code: string;
  three_digit_code: string;
  ground_handler: string;
  url: string | null;
  country: string;
  status: boolean;
  created_at: string;
  airline_name?: string;
};

export { Airline };
