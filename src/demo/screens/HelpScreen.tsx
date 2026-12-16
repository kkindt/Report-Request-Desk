import { Button } from '../../components/Button/Button';
import type { AppMode } from '../mode';

interface Props {
  mode: AppMode;
  roleLabel: string;
  onModeChange: (mode: AppMode) => void;
  onReset: () => void;
}

export function HelpScreen({ mode, roleLabel, onModeChange, onReset }: Props) {
  const live = mode === 'live';
  return (
    <>
      <h1 id="page-title" tabIndex={-1}>Help</h1>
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
              <li>Choose <strong>Requester</strong> in “View as” and create a request.</li>
              <li>Switch to <strong>Reviewer</strong>, open the request and send it for approval.</li>
              <li>Switch to <strong>Admin</strong> and approve it, reject it, or return it for changes.</li>
              <li>Switch to <strong>Viewer</strong> to see what a read-only role sees.</li>
            </ol>
            <h2>There is no sign-in</h2>
            <p>The “View as” menu stands in for signing in. Changing it reshapes the data and the actions on every screen.</p>
          </>
        )}

        <h2 id="mode-title">Live mode</h2>
        <p id="mode-desc">
          {live
            ? `Live mode is on. You are locked to the ${roleLabel} role, and the demo controls are hidden. Turn it off to switch roles again.`
            : `Live mode shows the app as a client would use it: the role is locked to the one you have now (${roleLabel}), and the role switcher, demo notices, guided start and demo controls are hidden. You can turn it off here at any time.`}
        </p>
        <button
          type="button"
          className="app-theme-toggle app-mode-toggle"
          aria-pressed={live}
          aria-describedby="mode-desc"
          onClick={() => onModeChange(live ? 'demo' : 'live')}
        >
          <span className="app-theme-toggle__track" aria-hidden="true">
            <span className="app-theme-toggle__thumb" />
          </span>
          Live mode
        </button>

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
