import { Panel } from '../shared/petalia-ui';
import { PetaliaMark } from '../shell/petalia-mark';

export function AuthCard({ title, subtitle, children }) {
  return (
    <Panel className="w-full max-w-md p-6 sm:p-8">
      <div className="mb-6 flex flex-col items-center gap-3 text-center">
        <PetaliaMark className="size-14" />
        <p className="pt-eyebrow">Super Admin</p>
        <h1 className="pt-display text-3xl sm:text-4xl">{title}</h1>
        <p className="pt-muted">{subtitle}</p>
      </div>
      {children}
    </Panel>
  );
}
