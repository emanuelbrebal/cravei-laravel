export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: 'organizador' | 'comprador';
}

export interface SharedData {
    auth: { user: AuthUser | null };
    demo: boolean;
    flash: {
        success: string | null;
        numeros_comprados: number[];
        /** Nome da conta de demonstração em que a pessoa acabou de entrar com um toque. */
        entrou: string | null;
    };
    [key: string]: unknown;
}
