import { trackEvent } from '../../services/analytics';
import { FormEvent, useMemo, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import s from './FunctionalGroups.module.css';
import { PageHeader, Notice, Spinner, Icon } from '../../components/ui';
import { Structure2D } from '../../components/Structure2D';
import { FUNCTIONAL_GROUPS, getGroupDef, GroupMatch, CATEGORY_LABELS, GroupCategory } from '../../chem/functionalGroups';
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
  // Todas as ocorrências na cor do grupo; os botões numerados mostram uma de cada vez.
  const hlSets = hl
    ? hl.occurrences.filter((_, i) => hlOcc === null || hlOcc === i).map((o) => ({ atoms: o.atoms, bonds: o.bonds, color: hl.color }))
    : undefined;

  return (
    <div>
      <PageHeader
        title="Funções orgânicas"
        description="Reconhecimento estrutural por padrões SMARTS executados no RDKit, a partir da conectividade dos átomos, nunca do nome da substância. Cada função orgânica é identificada pelo seu grupo funcional. Alceno, alcino e anel aromático não são funções: aparecem à parte, como classificação da cadeia."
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
              {groups && groups.length === 0 && <p className="faint">Nenhuma função orgânica ou classificação de cadeia da biblioteca foi encontrada.</p>}
              {groups && groups.length > 0 && (
                <ul className={s.found}>
                  {groups.map((g, i) => (
                    <li key={g.id} className={i > 0 && isChain(g.id) && !isChain(groups[i - 1].id) ? s.chainStart : undefined}>
                      <button aria-pressed={hlGroup === g.id} onClick={() => { setHlGroup(hlGroup === g.id ? null : g.id); setHlOcc(null); setSelected(g.id); }} style={{ ['--c' as string]: g.color }}>
                        <span className={s.swatch} />
                        <span>{g.name}</span>
                        <span className={s.catTag}>{CATEGORY_LABELS[getGroupDef(g.id)!.category].sub}</span>
                        <span className="mono faint">{g.count} {g.count === 1 ? 'ocorrência' : 'ocorrências'}</span>
                      </button>
                      {hlGroup === g.id && g.count > 1 && (
                        <div className={s.occs} role="group" aria-label={`Ocorrências de ${g.name}`} style={{ ['--c' as string]: g.color }}>
                          <span className={s.occLabel}>Ver uma de cada vez:</span>
                          <button type="button" className={s.occ} aria-pressed={hlOcc === null} onClick={() => setHlOcc(null)}>
                            Todas
                          </button>
                          {g.occurrences.map((_, i) => (
                            <button key={i} type="button" className={s.occ} aria-pressed={hlOcc === i} onClick={() => setHlOcc(i)}>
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
              Clique em um grupo para destacar seus átomos na estrutura. Se o grupo aparece mais de uma vez, use os botões numerados para ver cada ocorrência separadamente.
            </p>
          </div>
        </div>
      </section>

      <div className={s.library}>
        <nav className={`panel ${s.list}`} aria-label="Funções orgânicas e classificações da cadeia">
          {(Object.keys(CATEGORY_LABELS) as GroupCategory[]).map((cat) => (
            <div key={cat} className={s.listSection}>
              <div className={s.listHeading}>{CATEGORY_LABELS[cat].heading}</div>
              {FUNCTIONAL_GROUPS.filter((g) => g.category === cat).map((g) => (
                <button key={g.id} aria-current={selected === g.id} onClick={() => setSelected(g.id)} style={{ ['--c' as string]: g.color }}>
                  <span className={s.swatch} />
                  {g.name}
                  {groups?.some((x) => x.id === g.id) && <span className={s.present}>presente</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <article className={`panel ${s.detail}`}>
          <p className={s.kind}>
            {CATEGORY_LABELS[def.category].kind} · {CATEGORY_LABELS[def.category].sub}
          </p>
          <h2>{def.name}</h2>
          <p className={s.general}>{def.generalStructure}</p>
          <dl className={s.facts}>
            <dt>Nomenclatura</dt>
            <dd>{def.nomenclature}</dd>
            <dt>Características químicas</dt>
            <dd>{def.characteristics}</dd>
            <dt>Propriedades relevantes</dt>
            <dd>{def.properties}</dd>
            <dt>{def.category === 'insaturacao' || def.category === 'aromatico' ? 'Padrão SMARTS' : 'Grupo funcional (SMARTS)'}</dt>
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

const isChain = (id: string) => {
  const c = getGroupDef(id)?.category;
  return c === 'insaturacao' || c === 'aromatico';
};
