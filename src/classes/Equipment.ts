import { store } from '@/store'
import { AbilityPackage, ColorMap, Material } from '@/class'
import { isUndefined } from 'vue-simple'
import cloneDeep from 'lodash/cloneDeep'

class Part {
  private name_: string
  private material_options_: string[]
  private material_: Material
  private primary_: boolean

  get Summary() {
    var summary = this.name_ + ' ('
    if (this.material_ != null) {
      summary += this.material_.Name + ')'
      return summary
    } else {
      for (var material of this.material_options_) {
        summary += material + '/'
      }
      return summary.substring(0, summary.length - 1) + ')'
    }
  }

  get HasMaterial() {
    return this.material_ != null
  }
  get Element() {
    return this.HasMaterial ? this.Material.Element : '(' + this.Name + ' Element' + ')'
  }

  get Name() {
    return this.name_
  }

  get Material() {
    return this.material_
  }

  set Material(mat: Material) {
    this.material_ = mat
  }

  get MaterialOptions() {
    return this.material_options_
  }

  get Primary() {
    return this.primary_
  }

  public static Deserialize(data: IPartData): Part {
    const t = new Part()
    t.setPartData(data)
    return t
  }

  public setPartData(data: IPartData): void {
    this.name_ = data.name || ''
    this.material_options_ = data.material_options || []
    this.material_ = null
    if ('material' in data) {
      var material = new Material()
      material.setMaterialData(data.material)
      this.material_ = material
    }
    this.primary_ = data.primary || false
  }
}

class Equipment extends AbilityPackage {
  private durability_: number
  private load_: number
  private block_: number
  private guard_: number
  protected hands_: number
  protected rarity_: string
  protected parts_: Part[]

  // ==========================================================
  // GETTERS
  // ==========================================================
  get HasBlock() {
    return this.block_ > 0
  }
  get HasGuard() {
    return this.guard_ > 0
  }

  get Block() {
    return this.block_
  }
  get Guard() {
    return this.guard_
  }
  get HandString() {
    return String(this.hands_)
  }
  get HandsPhrase() {
    if (this.category_ == 'Natural') return ''
    if (this.hands_ == 0) return '_No Handed_ '
    if (this.hands_ == 1) return '_One-Handed_ '
    else return '_Two-Handed_ '
  }

  override get HasKeywords() {
    for (var part of this.parts_) {
      if (part.HasMaterial && part.Material.Keywords.length > 0) return true
    }
    return this.keywords_.length > 0
  }

  override get Keywords() {
    var keywords = this.keywords_
    for (var part of this.parts_) {
      if (part.HasMaterial) {
        keywords = [...keywords, ...part.Material.Keywords]
      }
    }
    return keywords
  }

  override get Element() {
    var element = ''
    for (var part of this.parts_) {
      element += part.Element + ', '
    }
    return element.substring(0, element.length - 2)
  }

  override get AbilityKeywords() {
    var keywords = []
    for (var part of this.parts_) {
      if (part.HasMaterial) {
        keywords = [...keywords, ...part.Material.AbilityKeywords]
      }
    }
    return keywords
  }

  get Load() {
    return this.load_
  }
  get Size() {
    var sizes = ['Tiny', 'Small', 'Medium', 'Large']
    return sizes[this.load_]
  }
  get IsEquipment() {
    return true
  }
  get Hands() {
    return this.hands_
  }
  get Header() {
    return this.name_ + ' - ' + this.Category
  }
  get HasHands() {
    return this.hands_ > 0
  }
  get HandsHeader() {
    return '**Hands:** _' + this.hands_ + '_'
  }
  get HasParts() {
    return this.parts_.length > 0
  }
  get PartsHeader() {
    var parts = '**Parts:** '
    for (var part of this.parts_) {
      parts += part.Summary + ', '
    }
    return parts.substring(0, parts.length - 2)
  }

  get Durability() {
    return this.durability_
  }
  public get Icon() {
    if (this.Type == 'Weapon') return require('@/assets/weapons/' + this.Category + '.svg')
    if (this.Category == 'Error' || this.Category == 'Hide') return ''
    if (this.Category == 'Camp Item') return require('@/assets/Camp.svg')
    if (this.Category == 'Throwing') return require('@/assets/weapons/' + this.Category + '.svg')
    return require('@/assets/' + this.Category + '.svg')
  }
  public get Rarity() {
    return this.rarity_
  }
  get HasHeadline() {
    return true
  }

  get Headline() {
    if (this.Type == 'Armor')
      return (
        '**_Rarity_:** ' +
        this.Rarity +
        '; **_Guard_:** ' +
        this.Guard +
        '; **_Block_:** ' +
        this.Block +
        '; **_Load_:** ' +
        this.Load +
        '; **_Durability_:** ' +
        (this.Durability > 0 ? this.Durability : 'NA')
      )
    return (
      '**_Rarity_:** ' +
      this.Rarity +
      '; **_Load_:** ' +
      this.Load +
      '; **_Durability_:** ' +
      (this.Durability > 0 ? this.Durability : 'NA') +
      (this.HasHands ? '; **_Hands:** ' + this.Hands : '')
    )
  }

  public get Color() {
    if (this.Type == 'Weapon') return ColorMap.get('Weapon')
    if (this.Type == 'Armor') return ColorMap.get('Armor')
    return ColorMap.get('Equipment')
  }

  // ==========================================================
  // SERIALIZATION
  // ==========================================================
  public static Deserialize(data: IEquipmentBaseData): Equipment {
    const t = new Equipment(data.name)
    t.setEquipmentBaseData(data)
    return t
  }

  public setEquipmentBaseData(data: IEquipmentBaseData): void {
    this.setAbilityPackageData(data)
    this.load_ = data.load || 0
    this.durability_ = data.durability || 0
    this.hands_ = data.hands || 0
    this.rarity_ = data.rarity || 'Basic'
    this.guard_ = data.guard || 0
    this.block_ = data.block || 0
    this.parts_ = []
    if ('parts' in data) {
      for (var part of data.parts) {
        const newPart = new Part()
        newPart.setPartData(part)
        this.parts_.push(newPart)
      }
    }
  }

  public static CreateEquipment(data: IEquipmentData): Equipment {
    var t = cloneDeep(store.getters.getAnyEquipment(data.base))
    t.setEquipmentData(data)
    return t
  }

  private setEquipmentData(data: IEquipmentData): void {
    this.name_ = data.overrideName || this.name_
    if ('materials' in data) {
      if (!data.overrideName && data.materials.length > 0) {
        this.name_ = data.materials[0] + ' ' + this.name_
      }
      for (var i = 0; i < this.parts_.length; i++) {
        this.parts_[i].Material = store.getters.getMaterial(data.materials[i])
      }
    }
  }
}

export default Equipment
