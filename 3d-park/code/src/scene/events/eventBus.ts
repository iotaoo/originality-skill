// eventBus：场景事件总线（A2）——场景层向 React HUD 输出事件的唯一通道，on/off/emit
export type SceneEventType = 'building-click' | 'scene-click-blank'

type Handler<T = unknown> = (payload: T) => void

const handlers = new Map<SceneEventType, Set<Handler>>()

export function on<T>(type: SceneEventType, handler: Handler<T>): () => void {
  if (!handlers.has(type)) {
    handlers.set(type, new Set())
  }
  handlers.get(type)!.add(handler as Handler)
  // 返回取消订阅函数，便于 React effect 清理
  return () => off(type, handler)
}

export function off<T>(type: SceneEventType, handler: Handler<T>): void {
  handlers.get(type)?.delete(handler as Handler)
}

export function emit<T>(type: SceneEventType, payload?: T): void {
  handlers.get(type)?.forEach((handler) => handler(payload))
}
