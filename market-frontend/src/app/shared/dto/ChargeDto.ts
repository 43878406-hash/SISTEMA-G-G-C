export interface ChargeResponseDTO {
    id: number;
    name: string;
    description: string;
    amount: number | null;
}

export interface ChargeRequestDTO {
    name: string;
    description: string;
    amount: number;
}
