import { AGREEMENTS_TO_PUBLISH } from '@/lib/contribution-rules';

export type ShownContribution = {
  kind: 'COURSE' | 'INFO';
  title: string;
  code: string | null;
  semester: number | null;
  credits: string | null;
  details: string | null;
  sourceUrl: string | null;
  isFix: boolean;
  votes: { agree: boolean; reason: string | null }[];
};

/** One item and where its vote stands. Who voted is never shown. */
export default function ContributionCard({ item, note, children }: { item: ShownContribution; note?: string; children?: React.ReactNode }) {
  const agreed = item.votes.filter((v) => v.agree).length;
  const against = item.votes.filter((v) => !v.agree);

  return (
    <article className="card space-y-2 p-5">
      <p className="text-xs font-semibold text-text-muted">
        {item.isFix ? 'Correction of a ' : 'New '}{item.kind === 'COURSE' ? 'course' : 'note'}{note ? ` · ${note}` : ''}
      </p>
      <h3 className="font-semibold break-words">{item.code ? `${item.code}: ` : ''}{item.title}</h3>
      {item.kind === 'COURSE' && (
        <p className="text-sm text-text-muted">
          {item.semester ? `Semester ${item.semester}` : item.isFix ? 'Semester as in the study plan' : 'Elective, no set semester'}
          {item.credits ? ` · ${item.credits} credit hours` : ''}
        </p>
      )}
      {item.details && <p className="whitespace-pre-line break-words text-sm">{item.details}</p>}
      {item.sourceUrl && (
        <a href={item.sourceUrl} target="_blank" rel="noreferrer nofollow ugc" className="block break-all text-sm font-semibold text-primary">{item.sourceUrl}</a>
      )}
      <p className="text-xs text-text-muted">{agreed} of {AGREEMENTS_TO_PUBLISH} agree · {against.length} disagree</p>
      {against.map((v, i) => <p key={i} className="text-sm text-danger">Disagreement: {v.reason}</p>)}
      {children}
    </article>
  );
}
