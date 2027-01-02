import { Composition, Folder } from "remotion";
import { Phase08aBild } from "./szenen/phase08a-bilder";
import { PHASE09_BILDER, Phase09Probe } from "./szenen/phase09-probe";
import { PHASE10A_SEK, Phase10aProbe } from "./szenen/phase10a-probe";
import { CoverRauchmelder, REEL20_SEK, Reel20Rauchmelder } from "./szenen/reel-20-rauchmelder";
import { CoverZigaretten, REEL21_SEK, Reel21Zigaretten } from "./szenen/reel-21-zigaretten";
import { CoverSpritpreisdeckel, REEL22_SEK, Reel22Spritpreisdeckel } from "./szenen/reel-22-spritpreisdeckel";
import { FUENF_STIMMEN_SEK, FuenfStimmen } from "./szenen/fuenf-stimmen";
import { Phase10bStandbild } from "./szenen/phase10b-standbilder";
import { REEL_DM_SEK, ReelDm } from "./ReelDm";
import { REEL_WEBGO_SEK, ReelWebgo } from "./ReelWebgo";
import { REEL_VERIVOX_SEK, ReelVerivox } from "./ReelVerivox";
import { CoverVerivox } from "./szenen/reel11-verivox";
import { REEL_ELSTER_SEK, ReelElster } from "./ReelElster";
import { CoverElster } from "./szenen/reel12-elster";
import { REEL_GHOST_SEK, ReelGhost } from "./ReelGhost";
import { CoverGhost } from "./szenen/reel13-ghost";
import { REEL_SIEGMUND_SEK, ReelSiegmund } from "./ReelSiegmund";
import { CoverSiegmund } from "./szenen/reel14-siegmund";
import { REEL_HUANG_SEK, ReelHuang } from "./ReelHuang";
import { CoverHuang } from "./szenen/reel15-huang";
import { REEL_HOTEL_SEK, ReelHotel } from "./ReelHotel";
import { CoverHotel } from "./szenen/reel16-hotel";
import { REEL_SCHEUER_SEK, ReelScheuer } from "./ReelScheuer";
import { CoverScheuer } from "./szenen/reel18-scheuer";
import { CoverWebgo } from "./szenen/reel10-webgo";
import { CoverDm } from "./szenen/reel09-dm";
import { BkaZahlen } from "./BkaZahlen";
import { McAfeeBalken } from "./McAfeeBalken";
import { SiebzigProzent } from "./SiebzigProzent";
import { Eisberg } from "./Eisberg";
import { AnrufTreppe } from "./AnrufTreppe";
import { DreiWorte } from "./DreiWorte";
import { Codewort } from "./Codewort";
import { ReelCodewort } from "./ReelCodewort";
import { REEL_NVIDIA_SEK, ReelNvidia } from "./ReelNvidia";
import { REEL_OUTLOOK_SEK, ReelOutlook } from "./ReelOutlook";
import { REEL_FIREWORKS_SEK, ReelFireworks } from "./ReelFireworks";
import { REEL_OPTIMIZELY_SEK, ReelOptimizely } from "./ReelOptimizely";
import { REEL_KASSENHACK_SEK, ReelKassenhack } from "./ReelKassenhack";
import { REEL_KI_PROMPTS_SEK, ReelKiPrompts } from "./ReelKiPrompts";
import { REEL_TODOIST_SEK, ReelTodoist } from "./ReelTodoist";
import { CoverTodoist, PROBE_TODOIST_SEK, ProbeTodoist } from "./ProbeTodoist";
import { CoverVideo02, Video02, VIDEO02_SEK } from "./Video02";
import { DOKU_DEMO_SEK, DokuDemo } from "./DokuDemo";
import { DOKU_DEMO2_SEK, DokuDemo2 } from "./DokuDemo2";
import { DOKU_DEMO3_SEK, DokuDemo3 } from "./DokuDemo3";
import { CoverShort03, CoverVideo03, Short03, SHORT03_SEK, Video03, VIDEO03_SEK } from "./Video03";
import { REQUISITEN_DEMO_SEK, RequisitenDemo } from "./requisiten";
import { FOTO3D_DEMO_SEK, Foto3DDemo, MEME_DEMO_SEK, MemeDemo, REGIE_DEMO_LANG_SEK, REGIE_DEMO_SHORT_SEK, RegieDemoLang, RegieDemoShort, TUTORIAL_DEMO_SEK, TutorialDemo } from "./RegieDemos";
import { NoirBegruessung } from "./intro-noir";
import { CoverShort03a } from "./szenen/short03a";

// Start im Voiceover (voiceover-01-mlx-1.7B-8bit.wav): BkaZahlen 0:36.5, Eisberg 0:47.2, McAfeeBalken 1:08.4,
// SiebzigProzent 1:50.4, AnrufTreppe 2:00.4, DreiWorte 2:51.2, Codewort 3:25.9
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Video01">
        <Composition
          id="BkaZahlen"
          component={BkaZahlen}
          durationInFrames={330}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="McAfeeBalken"
          component={McAfeeBalken}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="SiebzigProzent"
          component={SiebzigProzent}
          durationInFrames={210}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="Eisberg"
          component={Eisberg}
          durationInFrames={135}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="AnrufTreppe"
          component={AnrufTreppe}
          durationInFrames={1290}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="DreiWorte"
          component={DreiWorte}
          durationInFrames={225}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="Codewort"
          component={Codewort}
          durationInFrames={465}
          fps={30}
          width={1920}
          height={1080}
        />
      </Folder>
      <Folder name="Reels">
        {/* Reel 01: Codewort (Test) */}
        <Composition id="ReelCodewort" component={ReelCodewort} durationInFrames={1007} fps={30} width={1080} height={1920} />
        {/* Reel 02: Nvidia-Spionage */}
        <Composition id="ReelNvidia" component={ReelNvidia} durationInFrames={Math.round(REEL_NVIDIA_SEK * 30)} fps={30} width={1080} height={1920} />
        {/* Reel 03: Outlook-Ausfall */}
        <Composition id="ReelOutlook" component={ReelOutlook} durationInFrames={Math.round(REEL_OUTLOOK_SEK * 30)} fps={30} width={1080} height={1920} />
        {/* Reel 04: Fireworks AI (Uber, Notion) */}
        <Composition id="ReelFireworks" component={ReelFireworks} durationInFrames={Math.round(REEL_FIREWORKS_SEK * 30)} fps={30} width={1080} height={1920} />
        {/* Reel 05: Optimizely Supply-Chain-Hack (Zoom, BBC, IKEA) */}
        <Composition id="ReelOptimizely" component={ReelOptimizely} durationInFrames={Math.round(REEL_OPTIMIZELY_SEK * 30)} fps={30} width={1080} height={1920} />
        {/* Reel 06: Kassenterminal-Hack (CVE-2024-49138) */}
        <Composition id="ReelKassenhack" component={ReelKassenhack} durationInFrames={Math.round(REEL_KASSENHACK_SEK * 30)} fps={30} width={1080} height={1920} />
        {/* Reel 07: 2 Millionen KI-Prompts als Falle (Dragos) */}
        <Composition id="ReelKiPrompts" component={ReelKiPrompts} durationInFrames={Math.round(REEL_KI_PROMPTS_SEK * 30)} fps={30} width={1080} height={1920} />
        {/* Reel 08: Todoist gehackt – Passwörter in Aufgaben gesucht */}
        <Composition id="ReelTodoist" component={ReelTodoist} durationInFrames={Math.round(REEL_TODOIST_SEK * 30)} fps={30} width={1080} height={1920} />
        {/* Probe: Reel 08 neu (0–35 s) nach Vorbild-Regeln */}
        <Composition id="ReelWebgo" component={ReelWebgo} durationInFrames={Math.round(REEL_WEBGO_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="CoverWebgo" component={CoverWebgo} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="ReelVerivox" component={ReelVerivox} durationInFrames={Math.round(REEL_VERIVOX_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="CoverVerivox" component={CoverVerivox} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="ReelElster" component={ReelElster} durationInFrames={Math.round(REEL_ELSTER_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="CoverElster" component={CoverElster} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="ReelGhost" component={ReelGhost} durationInFrames={Math.round(REEL_GHOST_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="CoverGhost" component={CoverGhost} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="ReelSiegmund" component={ReelSiegmund} durationInFrames={Math.round(REEL_SIEGMUND_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="CoverSiegmund" component={CoverSiegmund} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="ReelHuang" component={ReelHuang} durationInFrames={Math.round(REEL_HUANG_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="CoverHuang" component={CoverHuang} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="ReelHotel" component={ReelHotel} durationInFrames={Math.round(REEL_HOTEL_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="CoverHotel" component={CoverHotel} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="ReelScheuer" component={ReelScheuer} durationInFrames={Math.round(REEL_SCHEUER_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="CoverScheuer" component={CoverScheuer} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="ReelDm" component={ReelDm} durationInFrames={Math.round(REEL_DM_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="CoverDm" component={CoverDm} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="ProbeTodoist" component={ProbeTodoist} durationInFrames={Math.round(PROBE_TODOIST_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="CoverTodoist" component={CoverTodoist} durationInFrames={1} fps={30} width={1080} height={1920} />
        {/* Video 02 (16:9): Kühlanlagen-Sabotage */}
        <Composition id="Video02Kuehlanlagen" component={Video02} durationInFrames={Math.round(VIDEO02_SEK * 30)} fps={30} width={1920} height={1080} />
        <Composition id="CoverVideo02" component={CoverVideo02} durationInFrames={1} fps={30} width={1920} height={1080} />
        {/* Video 03 (16:9): QR-Bankbrief */}
        <Composition id="Video03QrBrief" component={Video03} durationInFrames={Math.round(VIDEO03_SEK * 30)} fps={30} width={1920} height={1080} />
        <Composition id="CoverVideo03" component={CoverVideo03} durationInFrames={1} fps={30} width={1920} height={1080} />
        <Composition id="Short03aFreigabe" component={Short03} defaultProps={{ teil: "a" as const }} durationInFrames={Math.round(SHORT03_SEK.a * 30)} fps={30} width={1080} height={1920} />
        <Composition id="Short03bKurier" component={Short03} defaultProps={{ teil: "b" as const }} durationInFrames={Math.round(SHORT03_SEK.b * 30)} fps={30} width={1080} height={1920} />
        <Composition id="CoverShort03a" component={CoverShort03a} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="CoverShort03b" component={CoverShort03} defaultProps={{ oben: "EIN BRIEF.", akzent: "100.000 € WEG.", unten: "Und dann klingelt der Kurier …", objekt: "tuer" as const, pose: "frei-b-mind-blown.png" }} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="CoverShort03c" component={CoverShort03} defaultProps={{ oben: "EIN STRICH", akzent: "ENTSCHEIDET.", unten: "So erkennst du die falsche Bankseite", objekt: "url" as const, pose: "frei-b-zeigt-auf-dich.png" }} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="Short03cBindestrich" component={Short03} defaultProps={{ teil: "c" as const }} durationInFrames={Math.round(SHORT03_SEK.c * 30)} fps={30} width={1080} height={1920} />
        {/* Vorführung der Doku-Bausteine (planung/visuelle-techniken.md) */}
        <Composition id="DokuDemo" component={DokuDemo} durationInFrames={DOKU_DEMO_SEK * 30} fps={30} width={1920} height={1080} />
        <Composition id="DokuDemo2" component={DokuDemo2} durationInFrames={DOKU_DEMO2_SEK * 30} fps={30} width={1920} height={1080} />
        <Composition id="DokuDemo3" component={DokuDemo3} durationInFrames={DOKU_DEMO3_SEK * 30} fps={30} width={1920} height={1080} />
        <Composition id="DokuDemo3Short" component={DokuDemo3} durationInFrames={DOKU_DEMO3_SEK * 30} fps={30} width={1080} height={1920} />
        {/* Regie-System: Szenenplan → Video, beide Formate */}
        <Composition id="RegieDemoShort" component={RegieDemoShort} durationInFrames={Math.round(REGIE_DEMO_SHORT_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="RegieDemoLang" component={RegieDemoLang} durationInFrames={Math.round(REGIE_DEMO_LANG_SEK * 30)} fps={30} width={1920} height={1080} />
        <Composition id="MemeDemoShort" component={MemeDemo} durationInFrames={Math.round(MEME_DEMO_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="Foto3DDemoLang" component={Foto3DDemo} durationInFrames={Math.round(FOTO3D_DEMO_SEK * 30)} fps={30} width={1920} height={1080} />
        <Composition id="TutorialDemoLang" component={TutorialDemo} durationInFrames={Math.round(TUTORIAL_DEMO_SEK * 30)} fps={30} width={1920} height={1080} />
        <Composition id="TutorialDemoShort" component={TutorialDemo} durationInFrames={Math.round(TUTORIAL_DEMO_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="Foto3DDemoShort" component={Foto3DDemo} durationInFrames={Math.round(FOTO3D_DEMO_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="RequisitenDemo" component={RequisitenDemo} durationInFrames={REQUISITEN_DEMO_SEK * 30} fps={30} width={1080} height={1920} />
        {/* Phase 08a: Qualitätsproben als Standbild, Szene und Zustand per --props wählbar */}
        <Composition id="Phase08aBild" component={Phase08aBild} defaultProps={{ szene: 1 as const, zustand: "a" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
        {/* Phase 09: stumme Bewegungsprobe, zonen=true zeigt den freien Bereich der Apps */}
        <Composition id="Phase09Probe" component={Phase09Probe} defaultProps={{ zonen: false }} durationInFrames={PHASE09_BILDER} fps={30} width={1080} height={1920} />
        {/* Phase 10a: Vergleichsprobe mit Ton, app=true zeigt die ungefähren Bedienflächen */}
        <Composition id="Phase10aProbe" component={Phase10aProbe} defaultProps={{ app: false }} durationInFrames={Math.round(PHASE10A_SEK * 30)} fps={30} width={1080} height={1920} />
        {/* Phase 10b: Standbildproben zu Szene 1, 4 (mit 3D-Anschluss) und 8 */}
        <Composition id="Reel20Rauchmelder" component={Reel20Rauchmelder} durationInFrames={Math.round(REEL20_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="Reel21Zigaretten" component={Reel21Zigaretten} durationInFrames={Math.round(REEL21_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="Reel22Spritpreisdeckel" component={Reel22Spritpreisdeckel} durationInFrames={Math.round(REEL22_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="CoverRauchmelder" component={CoverRauchmelder} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="CoverZigaretten" component={CoverZigaretten} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="CoverSpritpreisdeckel" component={CoverSpritpreisdeckel} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="FuenfStimmen" component={FuenfStimmen} durationInFrames={Math.round(FUENF_STIMMEN_SEK * 30)} fps={30} width={1080} height={1920} />
        <Composition id="Phase10bStandbild" component={Phase10bStandbild} defaultProps={{ szene: "1" as const, s: 5 }} durationInFrames={1} fps={30} width={1080} height={1920} />
        <Composition id="MemeDemoLang" component={MemeDemo} durationInFrames={Math.round(MEME_DEMO_SEK * 30)} fps={30} width={1920} height={1080} />
      </Folder>
      <Folder name="Bausteine">
        {/* Begrüßung im Noir-Stil, Zeiten wie in Reel 04 */}
        <Composition id="IntroNoir" component={NoirBegruessung} durationInFrames={49} fps={30} width={1080} height={1920} defaultProps={{ nameAb: 0.38, ende: 1.62, bild: "figur/intro-noir.jpg" }} />
      </Folder>
    </>
  );
};
