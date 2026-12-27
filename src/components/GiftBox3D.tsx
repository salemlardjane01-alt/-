import {forwardRef} from 'react';

export type GiftVisualState = 'closed' | 'shaking' | 'open';

interface GiftBox3DProps {
  visualState: GiftVisualState;
  isPlaying: boolean;
  onPress: () => void;
}

export const GiftBox3D = forwardRef<HTMLButtonElement, GiftBox3DProps>(
  function GiftBox3D({visualState, isPlaying, onPress}, ref) {
    const isOpen = visualState === 'open';
    const isShaking = visualState === 'shaking';

    const motionClass = isShaking
      ? 'gift-motion--shaking'
      : isOpen
        ? 'gift-motion--open'
        : 'gift-motion--idle';

    const beamClass = isOpen
      ? isPlaying
        ? 'light-beam--active'
        : 'light-beam--settled'
      : '';

    const coreClass = isOpen
      ? isPlaying
        ? 'light-core--active'
        : 'light-core--settled'
      : '';

    return (
      <div className="gift-stage relative flex flex-col items-center justify-center">
        {/* Volumetric light pouring upward when opened */}
        <div aria-hidden="true" className={`light-beam ${beamClass}`} />
        <div aria-hidden="true" className={`light-core ${coreClass}`} />

        {/* Ambient golden floor radiance */}
        <div
          aria-hidden="true"
          className={`gift-floor-glow absolute rounded-full ${isOpen ? 'gift-floor-glow--open' : ''}`}
        />

        {/* Interactive 3D Golden Gift Box */}
        <button
          ref={ref}
          type="button"
          onClick={onPress}
          aria-label={isOpen ? 'أرح سمعك مرة أخرى' : 'افتح الهدية وأرح سمعك'}
          className="group relative z-10 flex min-h-[200px] min-w-[200px] cursor-pointer items-center justify-center rounded-3xl bg-transparent p-8 outline-none focus-visible:ring-2 focus-visible:ring-[#f6d573]/70 focus-visible:ring-offset-4 focus-visible:ring-offset-[#071228] active:scale-[0.98] transition-transform duration-150"
        >
          <div className={`gift-motion ${motionClass}`}>
            <div className={`gift-cube ${isOpen ? 'gift-cube--open' : ''}`}>
              {/* Base Interior (glows gold when open) */}
              <div className={`box-interior ${isOpen ? 'box-interior--lit' : ''}`} />

              {/* Base Faces */}
              <div className="box-face box-back" />
              <div className="box-face box-bottom" />
              <div className="box-face box-left">
                <div className="ribbon-v ribbon-v--shaded" />
              </div>
              <div className="box-face box-right">
                <div className="ribbon-v ribbon-v--shaded" />
              </div>
              <div className="box-face box-front">
                <div className="ribbon-v" />
              </div>

              {/* Hinged Golden Lid + Sculpted Bow */}
              <div className={`box-lid ${isOpen ? 'box-lid--open' : ''}`}>
                <div className="lid-face lid-back" />
                <div className="lid-face lid-left">
                  <div className="ribbon-v ribbon-v--shaded" />
                </div>
                <div className="lid-face lid-right">
                  <div className="ribbon-v ribbon-v--shaded" />
                </div>
                <div className="lid-face lid-front">
                  <div className="ribbon-v" />
                </div>
                <div className="lid-face lid-top">
                  <div className="lid-ribbon-x" />
                  <div className="lid-ribbon-z" />
                  <div className="bow-wrap">
                    <span className="bow-loop bow-loop-1" />
                    <span className="bow-loop bow-loop-2" />
                    <span className="bow-loop bow-loop-3" />
                    <span className="bow-loop bow-loop-4" />
                    <span className="bow-knot" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </button>

        {/* Ground Shadow */}
        <div
          aria-hidden="true"
          className="gift-shadow pointer-events-none -mt-12 rounded-full"
        />
      </div>
    );
  },
);
