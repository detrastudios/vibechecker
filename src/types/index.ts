export type Analysis = {
  id: string;
  photoDataUri: string;
  identification: {
    isPlantOrAnimal: boolean;
    name: string;
    species: string;
  };
  stressPercentage: number;
  happinessPercentage: number;
  aiComment: string;
  timestamp: number;
};
