import { MoabThumbnail } from "./moab/Thumbnail";
import { TOTAL as MB_TOTAL, MoabFilm, MoabSound, MoabType } from "./moab/Video";
import { DamThumbnail } from "./dam/Thumbnail";
import { TOTAL as DM_TOTAL, DamFilm, DamSound, DamType } from "./dam/Video";
import { JetThumbnail } from "./jet/Thumbnail";
import { TOTAL as JT_TOTAL, JetFilm, JetSound, JetType } from "./jet/Video";
import { TOTAL as TR_TOTAL, TriesteFilm, TriesteSound, TriesteType } from "./trieste/Video";
import { SeasonsThumbnail } from "./seasons/Thumbnail";
import { TriesteThumbnail } from "./trieste/Thumbnail";
import { SeasonsThumbnailAxis } from "./seasons/ThumbnailAxis";
import { TOTAL as SE_TOTAL, SeasonsFilm, SeasonsSound } from "./seasons/Video";
import { MonsoonThumbnail } from "./monsoon3d/Thumbnail";
import { TOTAL as MO_TOTAL, MonsoonFilm, MonsoonSound } from "./monsoon3d/Video";
import { TibetThumbnail } from "./tibet/Thumbnail";
import { TOTAL as TB_TOTAL, TibetFilm, TibetSound } from "./tibet/Video";
import { Tardigrades2Thumbnail } from "./tardigrades2/Thumbnail";
import { TOTAL as TD2_TOTAL, Tardigrades2Film, Tardigrades2Sound } from "./tardigrades2/Video";
import { T2_DEFAULT, T2_TL, Thorium2Film, Thorium2Sound, t2Metadata } from "./thorium2/Video";
import { ThoriumThumbnailSimple, Thorium2Thumbnail, ThoriumThumbnailVox } from "./thorium/ThumbnailVox";
import { ThoriumThumbnail } from "./thorium/Thumbnail";
import { TH_DEFAULT, TH_TL, ThoriumFilm, ThoriumSound, thMetadata } from "./thorium/Video";
import { MantisCover, MantisThumbnail } from "./mantis/Thumbnail";
import { MS_DEFAULT, MS_TOTAL, MantisShrimpShort, MantisSound, msMetadata } from "./mantis/Short";
import { HummingbirdCover, HummingbirdThumbnail } from "./hummingbird/Thumbnail";
import { HB_DEFAULT, HB_TOTAL, HummingbirdShort, HummingbirdSound, hbMetadata } from "./hummingbird/Short";
import { WM_DEFAULT, WM_TL, WorldModelsFilm, WorldModelsSound, wmMetadata } from "./worldmodels/Video";
import { TD_DEFAULT, TD_TL, TardigradeFilm, TardigradeSound, tdMetadata } from "./tardigrade/Video";
import React from "react";
import { Composition } from "remotion";
import { Main } from "./Main";
import { StyleScene } from "./Styles";
import { CastTest } from "./moss/CastTest";
import { MossVideo, MOSS_FRAMES } from "./moss/MossVideo";
import { MossAIEdit } from "./moss/MossAIEdit";
import { ZonesLesson, ZONES_FRAMES, ZONES_FPS } from "./zones/ZonesLesson";
import { UpscBranded, brandedFrames } from "./brand/UpscBrand";
import { MonsoonLesson, MONSOON_FRAMES, MONSOON_FPS } from "./monsoon/MonsoonLesson";
import { MonsoonStatics } from "./monsoon/Statics";
import { SeasonsLesson, SEASONS_FRAMES, SEASONS_FPS } from "./seasons2/SeasonsLesson";
import { SeasonsStatics } from "./seasons2/Statics";
import { PunchThumbnail } from "./punch/Thumbnail";
import { WorldModelsThumbnail } from "./worldmodels/Thumbnail";
import { ThumbSeasons, ThumbMonsoon } from "./thumbs/Thumbs";
import { WbLesson, WbAePreview, WB_FRAMES, WB_FPS } from "./wb/WbLesson";
import { Scene01 as Astra10S01 } from "./astra10/Scene01";
import * as A1 from "./astra10/ActI";
import { Scene01 as Astra19S01 } from "./astra19/Scene01";
import { Intro as Astra19Intro } from "./astra19/Brand";
import { Scene01 as BgmiS01 } from "./bgmi/Scene01";
import * as B1 from "./bgmi/ActI";
import { NsScene01 } from "./ns/Scene01";
import * as PSTK from "./punch/Stickers";
const PU = PSTK as unknown as Record<string, React.FC>;
import { MG_SCENES, MeghalayaFull, mgTotalFrames } from "./meghalaya/Scenes";
import { sceneDur as mgDur } from "./meghalaya/components";
import { LONG_SCENES, MeghalayaLongFull, longTotalFrames, longDur } from "./meghalaya/Long";
import { MeghalayaKineticFull, KineticBeatPreview, kineticTotalFrames, beatFrames } from "./meghalaya/kinetic/Full";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { staticFile, type CalculateMetadataFunction } from "remotion";
import { VO_SRC, totalFromAudio } from "./meghalaya/kinetic/timing";
import { AlphaFoldFull, AlphaFoldScene, AF_DEFAULT, AF_TL, afMetadata } from "./alphafold/Video";
import { MeghalayaThumbnail } from "./meghalaya/kinetic/Thumbnail";
import { AlphaFoldThumbnail } from "./alphafold/Thumbnail";
import { Stepwell3DFull, Stepwell3DScene, W3_DEFAULT, W3_TL, w3Metadata } from "./three/Video3D";
import { StepwellFull, StepwellScene, SW_DEFAULT, SW_TL, swMetadata } from "./stepwell/Video";
import { CrisprThumbnail } from "./crispr/Thumbnail";
import { ArchiveThumbnail } from "./archive/Thumbnail";
import { SoundOnly } from "./archive/Sound";
import { ArchiveFilm, archiveMetadata } from "./archive/Video";
import { StepwellThumbnail } from "./three/Thumbnail";
import { CrisprFull, CrisprScene, CR_DEFAULT, CR_TL, crMetadata } from "./crispr/Video";

/** the kinetic cut is exactly as long as its narration: measured voiceover.mp3 → last word → short end card */
const kineticMetadata: CalculateMetadataFunction<Record<string, unknown>> = async () => {
  const seconds = await getAudioDurationInSeconds(staticFile(VO_SRC));
  return { durationInFrames: Math.ceil(totalFromAudio(seconds) * 30) };
};
import * as N1 from "./ns/ActI";
import * as N2 from "./ns/ActII";
import * as N3 from "./ns/ActIII";
import * as N4 from "./ns/ActIV";
const NS: Record<string, React.FC> = { ...N1, ...N2, ...N3, ...N4 } as unknown as Record<string, React.FC>;
import * as B2 from "./bgmi/ActII";
import * as B3 from "./bgmi/ActIII";
import * as B4 from "./bgmi/ActIV";
const BG: Record<string, React.FC> = { ...B1, ...B2, ...B3, ...B4 } as unknown as Record<string, React.FC>;
import * as L1 from "./astra19/ActI";
import * as L2 from "./astra19/ActII";
import * as L3 from "./astra19/ActIII";
import * as L4 from "./astra19/ActIV";
const A19: Record<string, React.FC> = { ...L1, ...L2, ...L3, ...L4 } as any;
import * as A2 from "./astra10/ActII";
import * as A3 from "./astra10/ActIII";
import * as A4 from "./astra10/ActIV";
const A10: Record<string, React.FC> = { ...A1, ...A2, ...A3, ...A4 } as any;
import { AstraExplainer, ASTRA_FRAMES, ASTRA_FPS } from "./noksa/Astra";
const WbBranded = () => <UpscBranded contentFrames={WB_FRAMES} variant="seal" corner="bottom-right" opacity={0.95} size={0.085}><WbLesson /></UpscBranded>;
const SeasonsBranded = () => <UpscBranded contentFrames={SEASONS_FRAMES} variant="ink" corner="bottom-right"><SeasonsLesson /></UpscBranded>;
const MonsoonBranded = () => <UpscBranded contentFrames={MONSOON_FRAMES} variant="ink" corner="bottom-right"><MonsoonLesson /></UpscBranded>;
const ZonesLessonBranded = () => <UpscBranded contentFrames={ZONES_FRAMES} variant="ink" corner="bottom-right"><ZonesLesson /></UpscBranded>;

export const RemotionRoot = () => (
  <>
  <Composition id="Main" component={Main} durationInFrames={150} fps={30} width={1920} height={1080} />
  {(["lowpoly","diorama","paper","toon","night","autumn","winter","clay","pastel","sunset"] as const).map((s) => (
    <Composition key={s} id={"Style-" + s} component={StyleScene} defaultProps={{ style: s }} durationInFrames={150} fps={30} width={1280} height={720} />
  ))}
  <Composition id="MossCast" component={CastTest} durationInFrames={1} fps={24} width={1080} height={1080} />
  <Composition id="MossSilverTrail" component={MossVideo} durationInFrames={MOSS_FRAMES} fps={24} width={1080} height={1920} />
  <Composition id="MossAIEdit" component={MossAIEdit} durationInFrames={MOSS_FRAMES} fps={24} width={1080} height={1920} />
  <Composition id="ZonesLesson" component={ZonesLesson} durationInFrames={ZONES_FRAMES} fps={ZONES_FPS} width={2560} height={1440} />
  <Composition id="ZonesLessonBranded" component={ZonesLessonBranded} durationInFrames={brandedFrames(ZONES_FRAMES, ZONES_FPS)} fps={ZONES_FPS} width={2560} height={1440} />
  <Composition id="MonsoonLesson" component={MonsoonLesson} durationInFrames={MONSOON_FRAMES} fps={MONSOON_FPS} width={2560} height={1440} />
  <Composition id="UpscMonsoon" component={MonsoonBranded} durationInFrames={brandedFrames(MONSOON_FRAMES, MONSOON_FPS)} fps={MONSOON_FPS} width={2560} height={1440} />
  <Composition id="SeasonsLesson" component={SeasonsLesson} durationInFrames={SEASONS_FRAMES} fps={SEASONS_FPS} width={2560} height={1440} />
  <Composition id="UpscSeasons" component={SeasonsBranded} durationInFrames={brandedFrames(SEASONS_FRAMES, SEASONS_FPS)} fps={SEASONS_FPS} width={2560} height={1440} />
  <Composition id="SeasonsStatics" component={SeasonsStatics} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{ layer: "world0" }} />
  <Composition id="ThumbSeasons" component={ThumbSeasons} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="ThumbMonsoon" component={ThumbMonsoon} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="WbLesson" component={WbLesson} durationInFrames={WB_FRAMES} fps={WB_FPS} width={3840} height={2160} />
  <Composition id="UpscWbMonsoon" component={WbBranded} durationInFrames={brandedFrames(WB_FRAMES, WB_FPS)} fps={WB_FPS} width={3840} height={2160} />
  <Composition id="MonsoonStatics" component={MonsoonStatics} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{ layer: "paper" }} />
  <Composition id="WbAePreview" component={WbAePreview} durationInFrames={WB_FRAMES} fps={WB_FPS} width={1920} height={1080} />
    <Composition id="MeghalayaKinetic-Thumbnail" component={MeghalayaThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Punch-Thumbnail" component={PunchThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="MoabAerospace3D" component={MoabFilm} durationInFrames={MB_TOTAL} fps={60} width={1920} height={1080} />
    <Composition id="Moab3D-Type" component={MoabType} durationInFrames={MB_TOTAL} fps={60} width={1920} height={1080} />
    <Composition id="Moab3D-Thumbnail" component={MoabThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Moab3D-Thumbnail-TNT" component={MoabThumbnail} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{ last: "TNT" }} />
    <Composition id="Moab3D-Sound" component={MoabSound} durationInFrames={MB_TOTAL} fps={60} width={320} height={180} />
    <Composition id="DamStressTest3D" component={DamFilm} durationInFrames={DM_TOTAL} fps={60} width={1920} height={1080} />
    <Composition id="Dam3D-Type" component={DamType} durationInFrames={DM_TOTAL} fps={60} width={1920} height={1080} />
    <Composition id="Dam3D-Thumbnail" component={DamThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Dam3D-Sound" component={DamSound} durationInFrames={DM_TOTAL} fps={60} width={320} height={180} />
    <Composition id="JetEngine3D" component={JetFilm} durationInFrames={JT_TOTAL} fps={60} width={1920} height={1080} />
    <Composition id="Jet3D-Type" component={JetType} durationInFrames={JT_TOTAL} fps={60} width={1920} height={1080} />
    <Composition id="Jet3D-Thumbnail" component={JetThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Jet3D-Sound" component={JetSound} durationInFrames={JT_TOTAL} fps={60} width={320} height={180} />
    <Composition id="TriesteCrushDepth3D" component={TriesteFilm} durationInFrames={TR_TOTAL} fps={60} width={1920} height={1080} />
    <Composition id="Trieste3D-Type" component={TriesteType} durationInFrames={TR_TOTAL} fps={60} width={1920} height={1080} />
    <Composition id="Trieste3D-Thumbnail" component={TriesteThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Trieste3D-Sound" component={TriesteSound} durationInFrames={TR_TOTAL} fps={60} width={320} height={180} />
    <Composition id="Seasons3D" component={SeasonsFilm} durationInFrames={SE_TOTAL} fps={60} width={1920} height={1080} />
    <Composition id="Seasons3D-Thumbnail" component={SeasonsThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Seasons3D-Thumbnail-Axis" component={SeasonsThumbnailAxis} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Seasons3D-Sound" component={SeasonsSound} durationInFrames={SE_TOTAL} fps={60} width={320} height={180} />
    <Composition id="Monsoon3D" component={MonsoonFilm} durationInFrames={MO_TOTAL} fps={60} width={1920} height={1080} />
    <Composition id="Monsoon3D-Thumbnail" component={MonsoonThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Monsoon3D-Sound" component={MonsoonSound} durationInFrames={MO_TOTAL} fps={60} width={320} height={180} />
    <Composition id="Tibet" component={TibetFilm} durationInFrames={TB_TOTAL} fps={60} width={1920} height={1080} />
    <Composition id="Tibet-Thumbnail" component={TibetThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Tibet-Sound" component={TibetSound} durationInFrames={TB_TOTAL} fps={60} width={320} height={180} />
    <Composition id="Tardigrades2" component={Tardigrades2Film} durationInFrames={TD2_TOTAL} fps={60} width={1920} height={1080} />
    <Composition id="Tardigrades2-Thumbnail" component={Tardigrades2Thumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Tardigrades2-Sound" component={Tardigrades2Sound} durationInFrames={TD2_TOTAL} fps={60} width={320} height={180} />
    <Composition id="Thorium2" component={Thorium2Film} defaultProps={T2_DEFAULT} calculateMetadata={t2Metadata} durationInFrames={T2_TL.total} fps={30} width={1920} height={1080} />
    <Composition id="Thorium2-Sound" component={Thorium2Sound} defaultProps={T2_DEFAULT} calculateMetadata={t2Metadata} durationInFrames={T2_TL.total} fps={30} width={320} height={180} />
    <Composition id="Thorium-Thumbnail-Simple" component={ThoriumThumbnailSimple} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Thorium2-Thumbnail" component={Thorium2Thumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Thorium-Thumbnail-Vox" component={ThoriumThumbnailVox} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Thorium-Thumbnail" component={ThoriumThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="WorldModels-Thumbnail" component={WorldModelsThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="AlphaFold-Thumbnail" component={AlphaFoldThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="AlphaFold-Full" component={AlphaFoldFull} defaultProps={AF_DEFAULT} calculateMetadata={afMetadata} durationInFrames={AF_TL.total} fps={30} width={1920} height={1080} />
    {AF_TL.dur.map((fr, i) => <Composition key={`af${i}`} id={`AlphaFold-S${i + 1}`} component={AlphaFoldScene} defaultProps={{ i }} durationInFrames={fr} fps={30} width={1920} height={1080} />)}
    <Composition id="MainComposition" component={ArchiveFilm} defaultProps={SW_DEFAULT} calculateMetadata={archiveMetadata} durationInFrames={SW_TL.total} fps={30} width={1920} height={1080} />
    <Composition id="Tardigrades" component={TardigradeFilm} defaultProps={TD_DEFAULT} calculateMetadata={tdMetadata} durationInFrames={TD_TL.total} fps={30} width={1920} height={1080} />
    <Composition id="Tardigrades-Sound" component={TardigradeSound} defaultProps={TD_DEFAULT} calculateMetadata={tdMetadata} durationInFrames={TD_TL.total} fps={30} width={320} height={180} />
    <Composition id="Thorium" component={ThoriumFilm} defaultProps={TH_DEFAULT} calculateMetadata={thMetadata} durationInFrames={TH_TL.total} fps={30} width={1920} height={1080} />
    <Composition id="Thorium-Sound" component={ThoriumSound} defaultProps={TH_DEFAULT} calculateMetadata={thMetadata} durationInFrames={TH_TL.total} fps={30} width={320} height={180} />
    <Composition id="WorldModels" component={WorldModelsFilm} defaultProps={WM_DEFAULT} calculateMetadata={wmMetadata} durationInFrames={WM_TL.total} fps={30} width={1920} height={1080} />
    <Composition id="WorldModels-Sound" component={WorldModelsSound} defaultProps={WM_DEFAULT} calculateMetadata={wmMetadata} durationInFrames={WM_TL.total} fps={30} width={320} height={180} />
    <Composition id="Stepwells-Sound" component={SoundOnly} defaultProps={SW_DEFAULT} calculateMetadata={archiveMetadata} durationInFrames={SW_TL.total} fps={30} width={320} height={180} />
    <Composition id="Stepwells-3D" component={Stepwell3DFull} defaultProps={W3_DEFAULT} calculateMetadata={w3Metadata} durationInFrames={W3_TL.total} fps={30} width={1920} height={1080} />
    {W3_TL.dur.map((fr, i) => <Composition key={`w3${i}`} id={`W3-S${i + 1}`} component={Stepwell3DScene} defaultProps={{ i }} durationInFrames={fr} fps={30} width={1920} height={1080} />)}
    <Composition id="MantisShrimpShort" component={MantisShrimpShort} defaultProps={MS_DEFAULT} calculateMetadata={msMetadata} durationInFrames={MS_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="MantisSound" component={MantisSound} defaultProps={MS_DEFAULT} calculateMetadata={msMetadata} durationInFrames={MS_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Mantis-Cover" component={MantisCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="Mantis-Thumbnail" component={MantisThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Hummingbird-Cover" component={HummingbirdCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="Hummingbird-Thumbnail" component={HummingbirdThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="HummingbirdShort" component={HummingbirdShort} defaultProps={HB_DEFAULT} calculateMetadata={hbMetadata} durationInFrames={HB_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="HummingbirdSound" component={HummingbirdSound} defaultProps={HB_DEFAULT} calculateMetadata={hbMetadata} durationInFrames={HB_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Stepwells-Paper" component={StepwellFull} defaultProps={SW_DEFAULT} calculateMetadata={swMetadata} durationInFrames={SW_TL.total} fps={30} width={1920} height={1080} />
    {SW_TL.dur.map((fr, i) => <Composition key={`sw${i}`} id={`Stepwell-S${i + 1}`} component={StepwellScene} defaultProps={{ i }} durationInFrames={fr} fps={30} width={1920} height={1080} />)}
    <Composition id="Stepwells-Photo-Thumbnail" component={ArchiveThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Stepwells-Thumbnail" component={StepwellThumbnail} defaultProps={{ v: 1, text: true }} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="CRISPR-Thumbnail" component={CrisprThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="CRISPR-Full" component={CrisprFull} defaultProps={CR_DEFAULT} calculateMetadata={crMetadata} durationInFrames={CR_TL.total} fps={30} width={1920} height={1080} />
    {CR_TL.dur.map((fr, i) => <Composition key={`cr${i}`} id={`CRISPR-S${i + 1}`} component={CrisprScene} defaultProps={{ i }} durationInFrames={fr} fps={30} width={1920} height={1080} />)}
    <Composition id="MeghalayaKinetic-Full" component={MeghalayaKineticFull} durationInFrames={kineticTotalFrames(30)} calculateMetadata={kineticMetadata} fps={30} width={1920} height={1080} />
    {Array.from({ length: 28 }, (_, i) => <Composition key={`kb${i}`} id={`MeghalayaKinetic-B${i + 1}`} component={KineticBeatPreview} defaultProps={{ i }} durationInFrames={beatFrames(i, 30)} fps={30} width={1920} height={1080} />)}
    <Composition id="MeghalayaLong-Full" component={MeghalayaLongFull} durationInFrames={longTotalFrames(30)} fps={30} width={1920} height={1080} />
    {LONG_SCENES.map((C, i) => <Composition key={`ml${i}`} id={`MeghalayaLong-S${i + 1}`} component={C} durationInFrames={Math.round(longDur(i + 1) * 30)} fps={30} width={1920} height={1080} />)}
    <Composition id="Meghalaya-Full" component={MeghalayaFull} durationInFrames={mgTotalFrames(30)} fps={30} width={1920} height={1080} />
    {MG_SCENES.map((C, i) => <Composition key={`mg${i}`} id={`Meghalaya-S${i + 1}`} component={C} durationInFrames={Math.round(mgDur(i + 1) * 30)} fps={30} width={1920} height={1080} />)}
    {Array.from({ length: 18 }, (_, i) => { const id = String(i + 1).padStart(2, "0"); return PU[`PunchScene${id}`] ? <Composition key={`p${id}`} id={`Punch-S${id}`} component={PU[`PunchScene${id}`]} durationInFrames={19 * 60} fps={60} width={1920} height={1080} /> : null; })}
  <Composition id="Ns-S01" component={NsScene01} durationInFrames={19 * 60} fps={60} width={1920} height={1080} />
    {Array.from({ length: 23 }, (_, i) => { const id = String(i + 2).padStart(2, "0"); return <Composition key={`n${id}`} id={`Ns-S${id}`} component={NS[`NsScene${id}`]} durationInFrames={19 * 60} fps={60} width={1920} height={1080} />; })}
  <Composition id="Bgmi-S01" component={BgmiS01} durationInFrames={19 * 60} fps={60} width={1920} height={1080} />
    {Array.from({ length: 25 }, (_, i) => { const id = String(i + 2).padStart(2, "0"); return <Composition key={`b${id}`} id={`Bgmi-S${id}`} component={BG[`Scene${id}`]} durationInFrames={19 * 60} fps={60} width={1920} height={1080} />; })}
    <Composition id="Astra19-Intro" component={Astra19Intro} durationInFrames={4 * 60} fps={60} width={1920} height={1080} />
    <Composition id="Astra19-S01" component={Astra19S01} durationInFrames={19 * 60} fps={60} width={1920} height={1080} />
    {Array.from({ length: 23 }, (_, i) => { const id = String(i + 2).padStart(2, "0"); return <Composition key={`l${id}`} id={`Astra19-S${id}`} component={A19[`Scene${id}`]} durationInFrames={19 * 60} fps={60} width={1920} height={1080} />; })}
    <Composition id="Astra10-S01" component={Astra10S01} durationInFrames={25 * 60} fps={60} width={1920} height={1080} />
    {Array.from({ length: 23 }, (_, i) => { const id = String(i + 2).padStart(2, "0"); return <Composition key={id} id={`Astra10-S${id}`} component={A10[`Scene${id}`]} durationInFrames={25 * 60} fps={60} width={1920} height={1080} />; })}
  <Composition id="NoksaAstra" component={AstraExplainer} durationInFrames={ASTRA_FRAMES} fps={ASTRA_FPS} width={1920} height={1080} />
  </>
);
