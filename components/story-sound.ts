/** Decode only after the reader opts in. The scroll position, not elapsed time,
 * selects the cues, so reversing direction never repeats a shout. */
export class StorySound {
  private context?: AudioContext;
  private clips: AudioBuffer[] = [];
  private playing = new Set<AudioBufferSourceNode>();
  private played = new Set<number>();
  private position = 0;
  private enabled = false;
  private loading?: Promise<void>;
  private abort = new AbortController();

  async enable() {
    this.context ??= new AudioContext();
    const ctx = this.context;
    await ctx.resume();
    if (this.abort.signal.aborted) return;
    this.loading ??= Promise.all(["falling", "gust"].map(async name => {
      const file = await fetch('/sounds/precious-' + name + '.mp3', {signal:this.abort.signal});
      if (!file.ok) throw new Error('Sound unavailable');
      return ctx.decodeAudioData(await file.arrayBuffer());
    })).then(buffers => {this.clips = buffers;}).catch(error => {this.loading = undefined; throw error;});
    await this.loading;
    if (this.abort.signal.aborted) return;
    this.enabled = true;
    this.update(this.position);
  }

  update(progress: number) {
    this.position = progress;
    if (progress < .1) this.played.clear();
    const ctx = this.context;
    if (!ctx || !this.enabled || document.hidden || progress < .15 || progress >= .84) {
      this.stop();
      return;
    }
    const cue = (index:number, start:number, end:number, volume:number) => {
      if (progress < start || progress >= end || this.played.has(index)) return;
      this.played.add(index);
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      gain.gain.value = volume;
      source.buffer = this.clips[index];
      source.connect(gain).connect(ctx.destination);
      this.playing.add(source);
      source.onended = () => {this.playing.delete(source);source.disconnect();gain.disconnect();};
      source.start();
    };
    cue(0,.224,.47,.61);
    cue(1,.32,.79,.8);
  }

  stop() {
    for (const source of this.playing) source.stop();
    this.playing.clear();
  }
  mute() { this.enabled = false; this.stop(); }
  dispose() { this.mute(); this.abort.abort(); void this.context?.close(); }
}
