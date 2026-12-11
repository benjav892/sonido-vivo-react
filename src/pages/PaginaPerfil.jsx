import { useNavigate } from 'react-router-dom';
import PlantillaAdministrador from '../components/templates/PlantillaAdministrador';
import EncabezadoSeccion from '../components/molecules/EncabezadoSeccion';
import FormularioPerfil from '../components/organisms/FormularioPerfil';
import Boton from '../components/atoms/Boton';
import { useAuth } from '../context/AuthContext';
import { useEditarPerfil } from '../hooks/useEditarPerfil';
import { useSoloPersonal } from '../hooks/useSoloPersonal';
import { useTituloPagina } from '../hooks/useTituloPagina';

function PaginaPerfil() {
    const autorizado = useSoloPersonal();
    const navigate = useNavigate();
    const { usuario, logout } = useAuth();
    const { guardar, cargando, error, exito } = useEditarPerfil();
    useTituloPagina('Mi perfil');

    if (!autorizado) return null;

    function cerrarSesion() {
        logout();
        navigate('/login');
    }

    return (
        <PlantillaAdministrador>
            <EncabezadoSeccion titulo="Mi Perfil" />
            <div className="card shadow-sm p-4 mb-4">
                <h5 className="mb-3 text-primary">Datos de la cuenta</h5>
                <FormularioPerfil
                    usuario={usuario}
                    onGuardar={guardar}
                    cargando={cargando}
                    error={error}
                    exito={exito}
                />
            </div>
            <Boton variante="danger" texto="Cerrar sesión" onClick={cerrarSesion} />
        </PlantillaAdministrador>
    );
}

export default PaginaPerfil;
