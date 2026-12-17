import { Button } from '../../components/Button/Button';
import type { AppMode } from '../mode';
import { PageTitle } from '../page';
import { href } from '../router';

interface Props {
  mode: AppMode;
  onReset: () => void;
}

export function HelpScreen({ mode, onReset }: Props) {
  const live = mode === 'live';
  return (
    <>
      <PageTitle>Help</PageTitle>
      <div className="panel prose">
        {live ? (
          <>
            <h2>How a request moves</h2>
            <ol>
              <li>A <strong>Requester</strong> describes the report they need and submits it.</li>
              <li>A <strong>Reviewer</strong> checks it and sends it for approval, or returns it for changes.</li>
              <li>An <strong>Admin</strong> approves or rejects it, or returns it for changes.</li>
              <li>Approved reports can be read by everyone, including <strong>Viewers</strong>.</li>
            </ol>
            <h2>Why a button is locked</h2>
            <p>
              Some actions belong to another role or another step. A locked button stays on screen with a sentence saying why.
              “What you can do” lists every action for your role.
            </p>
          </>
        ) : (
          <>
            <h2>What this demo is</h2>
            <p>
              A Requester asks for a custom report, a Reviewer checks it, and an Admin approves or rejects it. The demo exists to
              show the component library working in a real flow. Every name, branch and number is invented.
            </p>
            <h2>How to try it</h2>
            <ol>
              <li>Choose <strong>Requester</strong> in Settings and create a request.</li>
              <li>Switch to <strong>Reviewer</strong>, open the request and send it for approval.</li>
              <li>Switch to <strong>Admin</strong> and approve it, reject it, or return it for changes.</li>
              <li>Switch to <strong>Viewer</strong> to see what a read-only role sees.</li>
            </ol>
            <h2>There is no sign-in</h2>
            <p>Choosing a role in Settings stands in for signing in. It reshapes the data and the actions on every screen.</p>
          </>
        )}

        <h2>Settings</h2>
        <p>
          <a href={href({ name: 'settings' })}>Settings</a> holds {live ? 'the theme and live mode' : 'the role you are signed in as, the theme and live mode'}.
        </p>

        {!live && (
          <>
            <h2>Start over</h2>
            <p>Your changes are kept for this browser tab only. Reset to go back to the 20 sample requests.</p>
            <Button onClick={onReset}>Reset demo data</Button>
          </>
        )}
      </div>
    </>
  );
}
