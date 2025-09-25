import { cloneDeep } from 'lodash-es';
import { BehaviorSubject } from 'rxjs';
import { GameState, durationCloseFull } from 'src/common/game/game-state';
import { InputAction, InputContext } from 'src/common/input';
import { swapRemove } from 'src/common/utils/array-utils';
import { Dict } from 'src/common/utils/ts-utils';
import { MenuType } from 'src/data/game-data/menu-data';
import { ServiceApp } from 'src/state/services/service-app';
import { ServiceInput } from 'src/state/services/service-input';
import { ServiceSettings } from 'src/state/services/service-settings';
import { Selectable } from 'src/view/widgets/selectable';
import { SelectableScope } from 'src/view/widgets/selectable-scope';
import { Vector2 } from 'three';
import Container, { Service } from 'typedi';

const dir = new Vector2();
const posA = new Vector2();
const posB = new Vector2();
const posC = new Vector2();

const defaultMenuState = {
  menus: <MenuType[]>[],
  focusedMenu: null,
  statBlockIndex: 0,
};

const _app = Container.get(ServiceApp);
const _settings = Container.get(ServiceSettings);
@Service()
export class ServiceMenu {
  public _state = cloneDeep(defaultMenuState);
  public _$ = new BehaviorSubject(this._state);
  public $ = this._$.asObservable();

  public readonly selectables: Selectable[] = [];
  public readonly scopes: Dict<SelectableScope> = {};
  private hover: Selectable = null;
  public pendingSelection: Selectable = null;

  private timeoutUnpause = null;
  private prevContext: InputContext = null;
  private actionThrottles: Dict<number> = {};
  
  constructor() {
    window.requestAnimationFrame(() => {
      _app.contexts$[InputContext.Menu].subscribe(({ state, input }) => {
        if (input.isActiveStart(InputAction.Cancel)) {
          // Focus the menu to the left if we're not on the left-most menu
          let indexMenu = this._state.menus.indexOf(this._state.focusedMenu);
          if (indexMenu > 0) {
            let menu: MenuType = null;
            // Loop until we've found a previous menu
            while (indexMenu > 0 && !menu) {
              --indexMenu;
              menu = this._state.menus[indexMenu];
            }
            this.focusMenu(menu);
          }
          // Otherwise, change to a different set of menus entirely
          else {
            switch (this._state.focusedMenu) {
              case MenuType.MissionDetails:
                this.openMenuSet(MenuType.Main);
              break;
              case MenuType.Main:
              default:
                this.closeMenus();
              break;
            }
          }
        }
        else
        if (input.isActiveStart(InputAction.ToggleMenu)) {
          this.closeMenus();
        }
        else
        if (input.isActiveStart(InputAction.Confirm)) {
          this.selectSelectable(this.hover);
        }
        else
        if (this.throttleInput(InputAction.Up, state, input)) {
          this.navigateMenu(dir.set(0, -1));
        }
        else
        if (this.throttleInput(InputAction.Down, state, input)) {
          this.navigateMenu(dir.set(0, 1));
        }
        else
        if (this.throttleInput(InputAction.Left, state, input)) {
          this.navigateMenu(dir.set(-1, 0));
        }
        else
        if (this.throttleInput(InputAction.Right, state, input)) {
          this.navigateMenu(dir.set(1, 0));
        }
      });
    });
  }

  closeMenus = (targetContext: InputContext = null) => {
    targetContext = targetContext || this.prevContext;

    if (targetContext) {
      this._state.menus = [];
      this._state.focusedMenu = null;
      this._$.next(this._state);

      _app.set({
        context: targetContext,
      });

      // Delay for 100ms longer than the full close duration lasts
      const delay = 1000 * durationCloseFull + 100
      this.timeoutUnpause = setTimeout(() => {
        _app.set({
          isPaused: false,
        });
        this.timeoutUnpause = null;
      }, delay);
    }
    else {
      console.error(`ERROR: [service-menu] unable to restore context, canceling close`);
    }
  }

  openMenuSet = (menu: MenuType) => {
    let newFocus: MenuType = null;
    switch(menu) {
      case MenuType.Main:
        clearTimeout(this.timeoutUnpause);
        _app.set({
          context: InputContext.Menu,
          isPaused: true,
        });

        this.prevContext = InputContext.PreGame;
        
        this._state.menus = [
          MenuType.Main,
        ];
        newFocus = MenuType.Main;
      break;
      case MenuType.MissionDetails:
        this._state.menus = [
          MenuType.MissionDetails,
          MenuType.MissionLocations,
          MenuType.StatBlock,
        ];
        newFocus = MenuType.MissionDetails;
      break;
      case MenuType.StageRoot:
        clearTimeout(this.timeoutUnpause);
        _app.set({
          context: InputContext.Menu,
          isPaused: true,
        });

        this.prevContext = InputContext.Stage;
        
        this._state.menus = [
          MenuType.StageRoot,
          MenuType.StageEquipment,
          MenuType.StatBlock,
        ];
        newFocus = MenuType.StageRoot;
      break;
      case MenuType.StageLevelUp:
        clearTimeout(this.timeoutUnpause);
        _app.set({
          context: InputContext.Menu,
          isPaused: true,
        });

        this.prevContext = InputContext.Stage;
        
        this._state.menus = [
          MenuType.StageLevelUp,
          MenuType.StageEquipment,
          MenuType.StatBlock,
        ];
        newFocus = MenuType.StageLevelUp;
      break;
      case MenuType.OptionsRoot:
        this._state.menus = [
          this._state.menus[0],
          MenuType.OptionsRoot,
          MenuType.OptionsDev,
        ];
        newFocus = MenuType.OptionsRoot;
      break;
    }
    if (newFocus) {
      this.focusMenu(newFocus);
    }
    else {
      this._$.next(this._state);
    }
  }

  focusMenu = (menu: MenuType) => {
    if (this._state.focusedMenu === menu) {
      return;
    }
    if (this._state.menus.includes(menu)) {
      const scope = this.scopes[menu];
      if (scope) {
        const selectable = scope.selectables.find(selectable => selectable.isSelected);
        if (selectable) {
          this.hoverSelectable(selectable, false);
        }
      }
      
      this._state.focusedMenu = menu;
      
      this._$.next(this._state);
    }
  }

  private throttleInput = (action: InputAction, state: GameState, input: ServiceInput) => {
    if (!input.isActive(action)) {
      this.actionThrottles[action] = _settings.menuRepeatInterval;
      return false;
    }
    else {
      this.actionThrottles[action] += state.unscaledDeltaTime;
      if (this.actionThrottles[action] > _settings.menuRepeatInterval) {
        this.actionThrottles[action] %= _settings.menuRepeatInterval;
        return true;
      }
    }
  }

  public registerSelectable = (selectable: Selectable) => {
    this.selectables.push(selectable);

    // Delay to ensure that the parent scope has been registered
    setTimeout(() => {
      // Identify the immediate parent scope
      {
        let scope = this.findScopeAncestor(selectable);
        if (scope) {
          scope.selectables.push(selectable);
          selectable.scope = scope;
        }
      }
      // Identify the menu parent scope
      {
        let scope = this.findScopeAncestor(selectable, true);
        if (scope) {
          selectable.menuScope = scope;
        }
      }
    
      if (
        selectable.menuScope?.name === this._state.focusedMenu &&
        selectable.isSelected
      ) {
        this.hoverSelectable(selectable);
      }
    }, 10);

  }
  public unregisterSelectable = (selectable: Selectable) => {
    swapRemove(this.selectables, selectable);
    if (selectable.scope) {
      if (swapRemove(selectable.scope.selectables, selectable)) {
        selectable.scope = null;
        selectable.menuScope = null;
      }
    }
    if (this.hover === selectable) {
      this.hover = null;
    }
  }
  findScopeAncestor = (
    selectable: Selectable,
    mustBeMenu = false,
  ): SelectableScope => {
    const scopesList = Object.values(this.scopes);
    const checkParent = (elem: Element): SelectableScope => {
      const scope = scopesList.find(x => x.elem === elem);
      if (scope) {
        if (mustBeMenu) {
          if (scope.isMenu) {
            return scope;
          }
        }
        else {
          return scope;
        }
      }
      return elem?.parentElement && checkParent(elem.parentElement);
    }
    return checkParent(selectable.elem);
  }

  getScopeByFilter = (
    elem: Element,
    filter: (scope: SelectableScope) => boolean,
  ): SelectableScope => {
    const scopesList = Object.values(this.scopes);
    const checkParent = (elem: Element): SelectableScope => {
      const scope = scopesList.find(x => x.elem === elem);
      return (
        (
          scope &&
          filter(scope) &&
          scope
        ) ||
        (
          elem?.parentElement &&
          checkParent(elem.parentElement)
        )
      );
    }
    return checkParent(elem);
  }

  public registerScope = (scope: SelectableScope) => {
    this.scopes[scope.name] = scope;
  }
  public unregisterScope = (scope: SelectableScope) => {
    delete this.scopes[scope.name];
  }

  navigateMenu = (dir: Vector2) => {
    // Only process menu input if we have an active menu
    if (!this._state.focusedMenu) {
      return;
    }
    if (!this.hover) {
      this.hover = this.selectables[0] || null;
    }
    if (!this.hover) {
      return;
    }

    const hoverScope = this.hover.scope;
    const scopeWrappingX = this.getScopeByFilter(
      hoverScope.elem,
      scope => scope.wrapX
    );
    const scopeWrappingY = this.getScopeByFilter(
      hoverScope.elem,
      scope => scope.wrapY
    );
    const hoverScopeWidth = scopeWrappingX ? scopeWrappingX.elem.scrollWidth : window.innerWidth;
    const hoverScopeHeight = scopeWrappingY ? scopeWrappingY.elem.scrollHeight : window.innerHeight;

    const {
      x,
      y,
      width,
      height,
    } = this.hover.elem.getBoundingClientRect();
    const widthHalf = width * 0.5;
    const heightHalf = height * 0.5;

    // Get the edge midpoint of the hover
    if (this.hover.navWithOverlaps) {
      // Against the dir to allow overlaps
      posA.set(
        x + widthHalf - dir.x * widthHalf,
        y + heightHalf - dir.y * heightHalf,
      );
    }
    else {
      // With dir to exclude overlaps
      posA.set(
        x + widthHalf + dir.x * widthHalf,
        y + heightHalf + dir.y * heightHalf,
      );
    }

    let metaResults = this.selectables.map((selectable) => {
      const {
        x,
        y,
        width,
        height,
      } = selectable.elem.getBoundingClientRect();
      const widthHalf = width * 0.5;
      const heightHalf = height * 0.5;

      // Get the edge midpoint of the selectable, against the dir
      posB.set(
        x + widthHalf - dir.x * widthHalf,
        y + heightHalf - dir.y * heightHalf,
      );

      // Offset from selectable to hover
      posC.subVectors(posB, posA);

      // Shift any offsets that are 'behind' to 'before'
      if (posC.x === 0 || posC.x * dir.x < 0) {
        posC.x += dir.x * hoverScopeWidth;
      }
      if (posC.y === 0 || posC.y * dir.y < 0) {
        posC.y += dir.y * hoverScopeHeight;
      }

      // If the selectable is outside the parent scope,
      //   deprioritize it
      if (
        !this.getScopeByFilter(
          selectable.scope?.elem, 
          scope => scope === hoverScope
        )
      ) {
        if (
          hoverScope.wrapX &&
          dir.x
        ) {
          posC.x += dir.x * window.innerWidth * 100;
        }
        if (
          hoverScope.wrapY &&
          dir.y
        ) {
          posC.y += dir.y * window.innerHeight * 100;
        }

        // HACKY: Might have side-effects
        // Set the out of scope selectable a quarter 'behind' to prioritize in scope options
        posC.x += dir.x * hoverScopeWidth * 0.25;
        posC.y += dir.y * hoverScopeHeight * 0.25;
      }

      // If the selectable is outside the menu scope,
      //   exclude it if we're in a wrapping scope
      if (selectable.menuScope !== this.hover.menuScope) {
        if (
          this.hover.menuScope.wrapX &&
          dir.x
        ) {
          posC.x += dir.x * window.innerWidth * 100;
        }
        if (
          this.hover.menuScope.wrapY &&
          dir.y
        ) {
          posC.y += dir.y * window.innerHeight * 100;
        }
      }

      const score = posC.lengthSq();

      const result = {
        score,
        selectable,
      };

      return result;
    });

    metaResults = metaResults.sort((a, b) => {
      return a.score - b.score;
    });

    // NOTE: displays the navigating sorting for debugging

    // const debugMap = metaResults.map((result, index) => {
    //   let {
    //     selectable,
    //     score,
    //   } = result;
    //   selectable.setDebug(
    //     `${index}`,
    //     // index,
    //     // [
    //     //   index,
    //     //   x,
    //     //   y,
    //     //   width,
    //     //   height,
    //     // ],
    //     dir,
    //   );

    //   return Math.sqrt(score).toFixed(1);
    // });
    // console.log("[d] debugMap", debugMap);

    let hover = metaResults[0]?.selectable;
    this.hoverSelectable(hover);
    hover.elem.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
      inline: 'center',
    });
  };

  public hoverSelectable = (
    selectable: Selectable,
    focusScope = true,
  ) => {
    // Only process menu input if we have an active menu
    if (!this._state.focusedMenu) {
      return;
    }
    if (focusScope) {
      const scope = this.findScopeAncestor(selectable, true);
      if (scope) {
        this._state.focusedMenu = <MenuType>scope.name;
        this._$.next(this._state);
      }
    }

    this.selectables.forEach((x) => {
      if (x !== selectable) {
        x.isHovered = false;
      }
    });
    this.hover = selectable;
    if (this.hover) {
      this.hover.isHovered = true;
    }
    if (this.hover !== this.pendingSelection) {
      this.pendingSelection = null;
    }
  }

  public selectSelectable = (selectable: Selectable) => {
    // Only process menu input if we have an active menu
    if (!this._state.focusedMenu) {
      return;
    }
    selectable.select();
  }

  public test = (val?: any) => {
    console.log('menu test', val);
  }
}
