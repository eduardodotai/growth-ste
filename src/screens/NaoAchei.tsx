import { Link } from 'react-router';

export default function NaoAchei() {
  return (
    <div className="mx-auto grid max-w-[560px] gap-4 pt-16 text-center">
      <p className="num titulo text-[64px]" style={{ color: 'var(--lirio-forte)' }}>404</p>
      <h1 className="subtitulo text-[24px]">Essa página não existe no Maná.</h1>
      <p className="corpo" style={{ color: 'var(--tinta-2)' }}>O endereço pode ter mudado. A porção de hoje continua no mesmo lugar.</p>
      <Link to="/" className="btn btn-escuro mx-auto">Voltar para hoje</Link>
    </div>
  );
}
