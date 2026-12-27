import {useCallback, useEffect, useRef, useState} from 'react';
import {RotateCcw} from 'lucide-react';
import {CelebrationCanvas} from './components/CelebrationCanvas';
import {GiftBox3D, type GiftVisualState} from './components/GiftBox3D';
import {SoundWave} from './components/SoundWave';
import {StarfieldCanvas} from './components/StarfieldCanvas';
import {useDuaAudio} from './hooks/useDuaAudio';

export default function App() {
  const [giftState, setGiftState] = useState<GiftVisualState>('closed');
  const [burstKey, setBurstKey] = useState(0);

  const giftButtonRef = useRef<HTMLButtonElement | null>(null);
  const openTimerRef = useRef<number | null>(null);

  const {playbackState, play} = useDuaAudio();

  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  const triggerOpenAndPlay = useCallback(() => {
    // Start audio immediately within the tap gesture for zero-latency playback
    play();

    if (giftState === 'closed') {
      setGiftState('shaking');
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
      openTimerRef.current = window.setTimeout(() => {
        setGiftState('open');
        setBurstKey((prev) => prev + 1);
      }, 560);
    } else if (giftState === 'open') {
      // Gentle celebratory replay burst when tapping the open gift or replay button
      setBurstKey((prev) => prev + 1);
    }
  }, [giftState, play]);

  const handleReplay = useCallback(() => {
    play();
    setBurstKey((prev) => prev + 1);
  }, [play]);

  const isPlaying = playbackState === 'playing';
  const hasEnded = playbackState === 'ended';

  return (
    <main className="night-sky relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden px-6">
      <StarfieldCanvas />
      <CelebrationCanvas burstKey={burstKey} originRef={giftButtonRef} />

      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        <GiftBox3D
          ref={giftButtonRef}
          visualState={giftState}
          isPlaying={isPlaying}
          onPress={triggerOpenAndPlay}
        />

        {/* Fixed-height slot underneath prevents vertical layout jumps across states */}
        <div className="mt-4 flex min-h-[104px] flex-col items-center justify-start">
          {giftState === 'closed' && !isPlaying && !hasEnded && (
            <button
              type="button"
              onClick={triggerOpenAndPlay}
              className="prompt-breathe font-display min-h-[44px] cursor-pointer whitespace-nowrap px-4 text-[1.65rem] font-bold tracking-wide text-[#f9f0d8] drop-shadow-[0_2px_12px_rgba(246,213,115,0.28)] outline-none focus-visible:ring-2 focus-visible:ring-[#f6d573]/70 focus-visible:rounded-xl sm:text-[1.9rem]"
            >
              المس الهدية 🎁
            </button>
          )}

          {isPlaying && (
            <div className="reveal-rise flex flex-col items-center gap-3">
              <SoundWave />
              <p className="font-display whitespace-nowrap text-[1.75rem] font-bold tracking-wide text-[#fff3cf] drop-shadow-[0_2px_14px_rgba(246,213,115,0.35)] sm:text-[2rem]">
                أرح سمعك
              </p>
            </div>
          )}

          {hasEnded && (
            <div className="reveal-rise flex flex-col items-center pt-2">
              <button
                type="button"
                onClick={handleReplay}
                className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#f6d573]/40 bg-[#0d1c3d]/75 px-6 py-2.5 text-[0.95rem] font-medium text-[#f8efda] shadow-[0_6px_24px_rgba(2,6,18,0.45)] backdrop-blur-md transition-all duration-150 hover:border-[#f6d573]/75 hover:bg-[#132854]/85 active:scale-[0.97] outline-none focus-visible:ring-2 focus-visible:ring-[#f6d573]/70"
              >
                <RotateCcw className="h-4 w-4 text-[#f6d573]" strokeWidth={2} />
                <span>اسمعه مرة أخرى</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
