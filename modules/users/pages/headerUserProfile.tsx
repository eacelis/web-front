import "./style.css";

export const Header = () => {
  return (
    <div className="header">
      <div className="container">
        <div className="div-wrapper">
          <div className="text">Perfil Crediticio</div>
        </div>

        <div className="div-wrapper">
          <p className="text-wrapper">
            Revisa tu salud financiera y el desglose de tu puntaje.
          </p>
        </div>
      </div>

      <div className="background-border">
        <div className="div">
          <div className="div-wrapper">
            <div className="text-wrapper-2">Juana Pérez</div>
          </div>

          <div className="container-2" />
        </div>

        <div className="avatar-del-usuario" />
      </div>
    </div>
  );
};
