import { store } from '@/store'
import { AbilityPackage, ColorMap } from '@/class'

// TODO: Track bonuses numerically
class Material {
  private name_: string
  private keywords_: string[]
  private ability_keywords_: string[]
  private effect_: string
  private elements_: string[]

  get Name() {
    return this.name_
  }
  get HasAbilityKeywords() {
    return this.ability_keywords_.length > 0
  }
  get AbilityKeywords() {
    return this.ability_keywords_
  }
  get Element() {
    return this.Element
  }
  get HasKeywords() {
    return this.keywords_.length > 0
  }
  get Keywords() {
    return this.keywords_
  }

  // ==========================================================
  // SERIALIZATION
  // ==========================================================
  public static Deserialize(data: IMaterialData): Material {
    const t = new Material()
    t.setMaterialData(data)
    return t
  }

  public setMaterialData(data: IMaterialData): void {
    this.name_ = data.name || ''
    this.effect_ = data.effect || ''
    this.elements_ = data.elements || []
    this.keywords_ = data.keywords || []
    this.ability_keywords_ = data.ability_keywords || []
  }
}

export default Material
