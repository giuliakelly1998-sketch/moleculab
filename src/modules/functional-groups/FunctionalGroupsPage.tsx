import { trackEvent } from '../../services/analytics';
import { FormEvent, useMemo, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import s from './FunctionalGroups.module.css';
import { PageHeader, Notice, Spinner, Icon } from '../../components/ui';
import { Structure2D } from '../../components/Structure2D';
import { FUNCTIONAL_GROUPS, getGroupDef, GroupMatch } from '../../chem/functionalGroups';
import { analyze, svgFromSmiles } from '../../chem/analysis';
import { useMolecule } from '../../state/MoleculeContext';
import { useRDKit } from '../../hooks/useRDKit';
import { useAppData } from '../../state/AppDataContext';
import type { MoleculeRecord } from '../../chem/molecule';
import { sanitizeSmiles } from '../../services/rdkit';
import { toUserMessage } from '../../services/errors';

export default function FunctionalGroupsPage() {
  useEffect(() => trackEvent('grupos'), []);
  const m = useMolecule();
  const { rdkit, status } = useRDKit();
  const { settings } = useAppData();
  const nav = useNavigate();
  const [selected, setSelected] = useState<string>(FUNCTIONAL_GROUPS[0].id);
  const [smilesInput, setSmilesInput] = useState('');
  const [testRec, setTestRec] = useState<MoleculeRecord | null>(null);
  const [testError, setTestError] = useState<string | null>(null);
  const [hlGroup, setHlGroup] = useState<string | null>(null);
  const [hlOcc, setHlOcc] = useState<number | null>(null);

  const subject = testRec ?? m.record;
  const groups: GroupMatch[] | null = useMemo(() => {
    if (!subject) return null;
    if (subject === m.record) return m.analysis?.groups ?? null;
    if (!rdkit) return null;
    return analyze(rdkit, subject)?.groups ?? null;
  }, [subject, m.record, m.analysis, rdkit]);

  const runTest = (e: FormEvent) => {
    e.preventDefault();
    setTestError(null);
    if (!rdkit) return;
    try {
      const canonical = sanitizeSmiles(rdkit, smilesInput);
      setTestRec({ key: `test:${canonical}`, source: 'rdkit-local', title: canonical, smiles: canonical, query: { text: smilesInput, type: 'smiles' }, retrievedAt: new Date().toISOString() });
      setHlGroup(null);
      setHlOcc(null);
    } catch (err) {
      setTestError(toUserMessage(err));
    }
  };

  const def = getGroupDef(selected)!;
  const hl = groups?.find((g) => g.id === hlGroup);
  const occColors = hl ? occurrenceColors(hl.color, hl.occurrences.length) : [];
  const hlSets = hl
    ? hl.occurrences
        .map((o, i) => ({ atoms: o.atoms, bonds: o.bonds, color: occColors[i] }))
        .filter((_, i) => hlOcc === null || hlOcc === i)
    : undefined;

  return (
    <div>
      <PageHeader
        title="Grupos funcionais"
        description="Reconhecimento estrutural por padrões SMARTS executados no RDKit. A classificação usa a conectividade dos átomos, nunca o nome da substância."
      />

      <section className={`panel ${s.analyzer}`}>
        <div className={s.analyzerHead}>
          <div>
            <h2>Análise da estrutura</h2>
            <p className="faint" style={{ fontSize: 13 }}>
              {testRec ? 'SMILES de teste (processado localmente).' : m.record ? `Molécula atual: ${m.record.title}` : 'Nenhuma molécula carregada: teste um SMILES ao lado ou use o Explorer.'}
            </p>
          </div>
        </div>
        {testError && <Notice kind="error">{testError}</Notice>}
        {status === 'loading' && <Spinner label="Carregando RDKit…" />}
        <div className={s.analyzerBody}>
          <div className={s.drawing}>
            {subject ? (
              <Structure2D record={subject} width={460} height={320} highlightSets={hlSets} />
            ) : (
              <p className="faint" style={{ fontSize: 14, textAlign: 'center' }}>A estrutura aparece aqui.</p>
            )}
          </div>
          <div className={s.results}>
              <form onSubmit={runTest} className={s.testForm}>
                <input className="input mono" value={smilesInput} onChange={(e) => setSmilesInput(e.target.value)} placeholder="SMILES, ex.: CC(=O)Oc1ccccc1C(=O)O" aria-label="SMILES para análise" maxLength={1000} spellCheck={false} />
                <button className="btn" type="submit" disabled={!rdkit || !smilesInput.trim()}>
                  Analisar
                </button>
                {testRec && (
                  <button className="btn btn-ghost" type="button" onClick={() => { setTestRec(null); setSmilesInput(''); setHlGroup(null); }}>
                    Limpar
                  </button>
                )}
              </form>
            <div className={s.resultsList}>
              {subject && !groups && <Spinner label="Analisando…" />}
              {groups && groups.length === 0 && <p className="faint">Nenhum dos grupos da biblioteca foi encontrado.</p>}
              {groups && groups.length > 0 && (
                <ul className={s.found}>
                  {groups.map((g) => (
                    <li key={g.id}>
                      <button aria-pressed={hlGroup === g.id} onClick={() => { setHlGroup(hlGroup === g.id ? null : g.id); setHlOcc(null); setSelected(g.id); }} style={{ ['--c' as string]: g.color }}>
                        <span className={s.swatch} />
                        <span>{g.name}</span>
                        <span className="mono faint">{g.count} {g.count === 1 ? 'ocorrência' : 'ocorrências'}</span>
                      </button>
                      {hlGroup === g.id && g.count > 1 && (
                        <div className={s.occs} role="group" aria-label={`Ocorrências de ${g.name}`}>
                          {g.occurrences.map((_, i) => (
                            <button key={i} type="button" className={s.occ} aria-pressed={hlOcc === i} onClick={() => setHlOcc(hlOcc === i ? null : i)} style={{ ['--c' as string]: occColors[i] }}>
                              <span className={s.swatch} />
                              {g.name} {i + 1}
                            </button>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="faint" style={{ fontSize: 12 }}>
              Clique em um grupo para destacar seus átomos. Quando há mais de uma ocorrência, cada uma ganha uma cor; clique em uma delas para vê-la sozinha. Átomos compartilhados aparecem com as duas cores.
            </p>
          </div>
        </div>
      </section>

      <div className={s.library}>
        <nav className={`panel ${s.list}`} aria-label="Biblioteca de grupos">
          {FUNCTIONAL_GROUPS.map((g) => (
            <button key={g.id} aria-current={selected === g.id} onClick={() => setSelected(g.id)} style={{ ['--c' as string]: g.color }}>
              <span className={s.swatch} />
              {g.name}
              {groups?.some((x) => x.id === g.id) && <span className={s.present}>presente</span>}
            </button>
          ))}
        </nav>

        <article className={`panel ${s.detail}`}>
          <h2>{def.name}</h2>
          <p className={s.general}>{def.generalStructure}</p>
          <dl className={s.facts}>
            <dt>Nomenclatura</dt>
            <dd>{def.nomenclature}</dd>
            <dt>Características químicas</dt>
            <dd>{def.characteristics}</dd>
            <dt>Propriedades relevantes</dt>
            <dd>{def.properties}</dd>
            <dt>Padrão SMARTS</dt>
            <dd>
              {def.smarts.map((sm) => (
                <code key={sm} className={s.smarts}>
                  {sm}
                </code>
              ))}
            </dd>
          </dl>
          <h3 className={s.exTitle}>Exemplos</h3>
          <div className={s.examples}>
            {def.examples.map((ex) => (
              <div key={ex.query} className={s.example}>
                <div className="svg-host" dangerouslySetInnerHTML={{ __html: rdkit ? svgFromSmiles(rdkit, ex.smiles, 220, 150, settings.theme === 'dark') ?? '' : '' }} />
                <div className={s.exFoot}>
                  <span title={ex.namePt}>{ex.namePt}</span>
                  <button className="btn btn-sm" onClick={() => nav(`/explorer?q=${encodeURIComponent(ex.query)}`)}>
                    Explorer <Icon name="arrow" size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="faint" style={{ fontSize: 12, marginTop: 14 }}>
            Limitações: os padrões cobrem os casos usuais da química orgânica introdutória. Anidridos, carbonatos, ureias e haletos de acila podem ser classificados de forma aproximada. Veja a <Link to="/knowledge/grupos-funcionais">base de conhecimento</Link>.
          </p>
        </article>
      </div>
    </div>
  );
}

/** Cores distintas para cada ocorrência: a primeira é a cor do grupo; as seguintes contrastam com ela. */
const OCC_PALETTE = ['#F2B84B', '#EF5FB6', '#3DDC97', '#8B6CFF', '#FF8A5B', '#5BC0EB', '#E5E7EB'];
function occurrenceColors(base: string, n: number): string[] {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const b = rgb(base);
  const far = OCC_PALETTE.filter((c) => Math.hypot(...rgb(c).map((v, i) => v - b[i])) > 110);
  const out = [base];
  for (let i = 1; i < n; i++) out.push(far[(i - 1) % far.length]);
  return out;
}
