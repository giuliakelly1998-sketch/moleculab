import { Link, useNavigate } from 'react-router-dom';
import s from './Overview.module.css';
import { SearchBar } from '../../components/SearchBar';
import { Logo } from '../../components/layout/Shell';
import { Icon } from '../../components/ui';
import { useAppData } from '../../state/AppDataContext';
import { useRDKit } from '../../hooks/useRDKit';
import { svgFromSmiles } from '../../chem/analysis';
import type { QueryMode } from '../../chem/queryDetect';

/** Estruturas de destaque: o desenho é gerado localmente a partir do SMILES; os dados vêm da PubChem ao abrir. */
const FEATURED = [
  { name: 'Cafeína', query: 'caffeine', smiles: 'Cn1c(=O)c2c(ncn2C)n(C)c1=O' },
  { name: 'Ácido acetilsalicílico', query: 'aspirin', smiles: 'CC(=O)Oc1ccccc1C(=O)O' },
  { name: 'Paracetamol', query: 'acetaminophen', smiles: 'CC(=O)Nc1ccc(O)cc1' },
  { name: 'Serotonina', query: 'serotonin', smiles: 'NCCc1c[nH]c2ccc(O)cc12' },
  { name: 'Dopamina', query: 'dopamine', smiles: 'NCCc1ccc(O)c(O)c1' },
  { name: 'D-Glicose', query: 'glucose', smiles: 'C([C@@H]1[C@H]([C@@H]([C@H](C(O1)O)O)O)O)O' },
  { name: 'Ibuprofeno', query: 'ibuprofen', smiles: 'CC(C)Cc1ccc(C(C)C(=O)O)cc1' },
  { name: 'Vanilina', query: 'vanillin', smiles: 'COc1cc(C=O)ccc1O' },
];

const MODULES = [
  { to: '/explorer', icon: 'explorer', title: 'Explorador molecular', text: 'Busca na PubChem e visualização 2D/3D interativa.' },
  { to: '/properties', icon: 'properties', title: 'Propriedades químicas', text: 'Propriedades com fonte e natureza do dado.' },
  { to: '/functional-groups', icon: 'groups', title: 'Funções orgânicas', text: '12 funções orgânicas e a classificação da cadeia, por SMARTS no RDKit.' },
  { to: '/calculator', icon: 'calculator', title: 'Calculadora química', text: '18 calculadoras com verificação dimensional.' },
  { to: '/elements', icon: 'table', title: 'Tabela periódica', text: '118 elementos com propriedades e célula unitária 3D.' },
  { to: '/knowledge', icon: 'knowledge', title: 'Base de conhecimento', text: 'Conteúdos com equações e referências.' },
];

export default function OverviewPage() {
  const nav = useNavigate();
  const { settings } = useAppData();
  const { rdkit } = useRDKit();

  const go = (text: string, mode: QueryMode = 'auto') => nav(`/explorer?q=${encodeURIComponent(text)}${mode !== 'auto' ? `&mode=${mode}` : ''}`);

  return (
    <div className={s.page}>
      <section className={s.hero}>
        <div className={s.heroText}>
          <div className={s.brandLine}>
            <Logo size={64} />
            <div>
              <h1>MOLECULAB</h1>
              <p className={s.byte}>THE BYTE LAB</p>
            </div>
          </div>
          <p className={s.slogan}>Explore a Química em escala molecular.</p>
          <p className={s.lede}>Estruturas, propriedades, funções orgânicas e cálculos químicos em um só lugar, com a origem de cada dado sempre visível.</p>
          <div className={s.search}>
            <SearchBar size="lg" onSearch={go} />
          </div>
        </div>
      </section>

      <div className={s.cols}>
        <section>
          <h2 className={s.h2}>Moléculas em destaque</h2>
          <div className={s.featured}>
            {FEATURED.map((f) => (
              <button key={f.query} className={`panel ${s.mol}`} onClick={() => go(f.query, 'name')}>
                <div className={`svg-host ${s.molSvg}`} dangerouslySetInnerHTML={{ __html: rdkit ? svgFromSmiles(rdkit, f.smiles, 200, 130, settings.theme === 'dark') ?? '' : '' }} />
                <span>{f.name}</span>
              </button>
            ))}
          </div>

          <h2 className={s.h2}>Módulos</h2>
          <div className={s.modules}>
            {MODULES.map((m) => (
              <Link key={m.to} to={m.to} className={`panel ${s.module}`}>
                <Icon name={m.icon} size={20} />
                <div>
                  <strong>{m.title}</strong>
                  <p>{m.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
