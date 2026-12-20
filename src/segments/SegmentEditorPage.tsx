import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { useEnvironmentParams } from '../flags/useEnvironmentParams';
import '../flags/editor/FlagEditorPage.css';
import { SegmentEditor } from './SegmentEditor';
import { useSegment } from './useSegment';

/** A segment's page: loads it fresh, then edits a snapshot that remounts only after a save or "Reload latest". */
export function SegmentEditorPage(): ReactNode {
  const { company, product, env } = useEnvironmentParams();
  const { segmentKey = '' } = useParams();
  const segment = useSegment(product, env, segmentKey);
  const [generation, setGeneration] = useState(0);
  const [justSaved, setJustSaved] = useState(false);
  return (
    <section>
      <Link to={`/c/${company}/p/${product}/e/${env}/segments`} className="back-link">Back to segments</Link>
      {segment.data === undefined || !segment.isFetchedAfterMount
        ? <><ApiErrorBanner error={segment.error} />{(segment.isPending || segment.isFetching) && <p className="page-status">Loading segment…</p>}</>
        : (
          <SegmentEditor
            key={generation}
            segment={segment.data}
            justSaved={justSaved}
            onSaved={() => { setJustSaved(true); setGeneration((value) => value + 1); }}
            onReload={async () => { await segment.refetch(); setJustSaved(false); setGeneration((value) => value + 1); }}
          />
        )}
    </section>
  );
}
