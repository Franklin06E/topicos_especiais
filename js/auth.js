const { createClient } = supabase;

const SUPABASE_URL = "https://ovlliduxdprxossdxuoo.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_6RMQ9Q6js9dv8ztNhHaowQ_nKbg8nRx";

export const cliente = createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
);


export async function cadastrarUsuario(
    name,
    cpf,
    email,
    password
) {

    try {

        const { data, error } =
            await cliente.auth.signUp({

                email: email,
                password: password,

                options: {
                    data: {
                        name: name,
                        cpf: cpf
                    }
                }
            });

        if (error) {
            throw error;
        }

        return {
            success: true,
            user: data.user
        };

    } catch (error) {

        console.error(error);

        return {
            success: false,
            error: error.message
        };
    }
}

export async function loginUsuario(
    email,
    password
) {
    try {
        const { data, error } = await cliente.auth.signInWithPassword({
            email: email,
            password: password,
            });

        if (error) {
            throw error;
        } else {
            return {
                success: true,
                user: data.user
            };
        }
    } catch (error) {

        console.error(error);
        return {
            success: false,
            error: error.message
        };
    }  
}