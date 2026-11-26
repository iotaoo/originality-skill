// BuildingInfoPanel：楼宇聚焦态信息面板——右侧滑出，展示楼层/面积/企业/能耗，关闭返回总览（M4/M8，SD-03 P2）
import { useAtomValue, useSetAtom } from 'jotai'
import { parkConfig } from '../config/parkConfig'
import { selectedBuildingIdAtom, sceneStateAtom } from '../state/atoms'
import SceneEngine from '../scene/SceneEngine'

export default function BuildingInfoPanel() {
  const selectedId = useAtomValue(selectedBuildingIdAtom)
  const setSelectedId = useSetAtom(selectedBuildingIdAtom)
  const setSceneState = useSetAtom(sceneStateAtom)
  const building = parkConfig.buildings.find((b) => b.id === selectedId)
  const open = Boolean(building)

  const handleClose = () => {
    // 关闭面板：清选中（面板显隐由该原子驱动）+ 状态回总览 + 相机回总览（SD-03 交互流程 3）
    setSelectedId(null)
    setSceneState('overview')
    SceneEngine.getInstance().flyToOverview()
  }

  return (
    <div className={`hud-glass hud-side-panel ${open ? 'open' : ''}`}>
      {building && (
        <>
          <button className="hud-close-btn" onClick={handleClose} aria-label="关闭面板">
            ×
          </button>
          <h2 className="hud-panel-title">{building.name}</h2>
          <div className="hud-panel-row">
            <span className="hud-panel-key">楼层</span>
            <span className="hud-panel-val">{building.floors} 层</span>
          </div>
          <div className="hud-panel-row">
            <span className="hud-panel-key">面积</span>
            <span className="hud-panel-val">{building.area.toLocaleString()} m²</span>
          </div>
          <div className="hud-panel-section">入驻企业</div>
          <ul className="hud-company-list">
            {building.companies.map((company) => (
              <li key={company}>{company}</li>
            ))}
          </ul>
          <div className="hud-panel-section">能耗</div>
          <div className="hud-panel-row">
            <span className="hud-panel-val hud-emphasis">
              {building.energy.toLocaleString()} kWh/日
            </span>
          </div>
        </>
      )}
    </div>
  )
}
