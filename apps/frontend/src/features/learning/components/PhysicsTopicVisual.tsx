import type { LearningTopic } from '../data/syllabus';
import { FrictionPlayground } from './FrictionPlayground';
import { ProjectileMotionPlayground } from './ProjectileMotionPlayground';

type PhysicsTopicVisualProps = {
  topicId: LearningTopic['id'];
  onSimulationContextChange?: (context: string) => void;
};

export function PhysicsTopicVisual({
  topicId,
  onSimulationContextChange,
}: PhysicsTopicVisualProps) {
  if (topicId === 'PHYSICS_MECHANICS_FREE_FALL') return <FreeFallDiagram />;
  if (topicId === 'PHYSICS_MECHANICS_PROJECTILE') {
    return <ProjectileMotionPlayground />;
  }
  if (topicId === 'PHYSICS_MECHANICS_SOLID_FRICTION') {
    return (
      <FrictionPlayground
        onSimulationContextChange={onSimulationContextChange}
      />
    );
  }

  return null;
}

function FreeFallDiagram() {
  return (
    <div>
      <svg
        viewBox="0 0 640 360"
        role="img"
        aria-labelledby="free-fall-title free-fall-description"
        className="w-full rounded-xl bg-gradient-to-b from-sky-500/5 to-phy/10 p-3 text-phy"
      >
        <title id="free-fall-title">Freely falling body</title>
        <desc id="free-fall-description">
          A ball falls vertically. Its positions are farther apart at equal
          time intervals because gravity increases its speed.
        </desc>
        <defs>
          <marker
            id="free-fall-arrow"
            markerWidth="10"
            markerHeight="10"
            refX="8"
            refY="3"
            orient="auto"
          >
            <path d="M0 0v6l9-3z" fill="currentColor" />
          </marker>
        </defs>
        <path
          d="M190 34v278"
          stroke="currentColor"
          strokeDasharray="7 8"
          strokeOpacity=".35"
          strokeWidth="3"
        />
        {[54, 74, 134, 234].map((y, index) => (
          <g key={y}>
            <circle cx="190" cy={y} r={index === 0 ? 11 : 9} fill="currentColor" />
            <path
              d={`M218 ${y}h74`}
              stroke="currentColor"
              strokeOpacity=".25"
              strokeWidth="1.5"
            />
            <text
              x="306"
              y={y + 5}
              fill="currentColor"
              fontSize="16"
              fontWeight="600"
            >
              {['t = 0 s · v = 0', 't = 1 s · v = 9.8 m/s', 't = 2 s · v = 19.6 m/s', 't = 3 s · v = 29.4 m/s'][index]}
            </text>
          </g>
        ))}
        <path
          d="M120 78v178"
          stroke="currentColor"
          strokeWidth="5"
          markerEnd="url(#free-fall-arrow)"
        />
        <text x="54" y="160" fill="currentColor" fontSize="18" fontWeight="700">
          g
        </text>
        <text x="390" y="310" fill="currentColor" fontSize="15">
          Equal time intervals · increasing displacement
        </text>
      </svg>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        In the ideal free-fall model, acceleration remains downward while the
        speed increases. Air resistance is neglected.
      </p>
    </div>
  );
}

