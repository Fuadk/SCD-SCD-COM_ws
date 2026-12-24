	//
import {   Component,   OnInit,   OnDestroy,  Output,   Input,   EventEmitter,   HostListener,  ChangeDetectorRef,  AfterViewInit,  Type} from '@angular/core';
import { DialogService } from '@progress/kendo-angular-dialog';
import { Subscription } from 'rxjs';
import { WindowManagerService, WindowInfo, TabGroup } from '../../../services/window-manager.service';
import { BreakpointObserver, Breakpoints, BreakpointState } from '@angular/cdk/layout';
import { Router } from '@angular/router';
import { starServices } from 'starlib';
import { StarNotifyService } from '../../../services/starnotification.service';
import { componentConfigDef } from '@modeldir/model';
import { TabAlignment } from '@progress/kendo-angular-layout';

declare function getParamConfig(): any;
		
	 import { ScdDisplayScdScdDisplayDiagramDiagramComponent } from '../scd-scd-display-diagram/scd-scd-display-diagram.component';
		
	 import { ScdApplicationUsersManagementComponent } from '../scd-application-users-management/scd-application-users-management.component';
		
	 import { ScdSymbolfactoryplusComponent } from '../scd-symbolfactoryplus/scd-symbolfactoryplus.component';
		
	 import { ScdApplicationTagsComponent } from '../scd-application-tags/scd-application-tags.component';
		
	 import { ScdApplicationDisplayComponent } from '../scd-application-display/scd-application-display.component';
		
	 import { ScdOpcuaServerDefinitionComponent } from '../scd-opcua-server-definition/scd-opcua-server-definition.component';
		
	 import { ScdApplicationLogManagementComponent } from '../scd-application-log-management/scd-application-log-management.component';
		//
	  
	declare function getParamConfig(): any;

	@Component({
	  selector: 'app-scd-mdi-win',

	  templateUrl: './scd-mdi-win.component.html',

	  styleUrls: ['./scd-mdi-win.component.scss'],
	
	  providers: [WindowManagerService] ,
	  standalone: false
	})
	export class ScdMdiWinComponent implements OnInit, OnDestroy, AfterViewInit {

	@Output() saveTriggerOutput: EventEmitter<any> = new EventEmitter();
  	@Output() formValidationChangedOutput: EventEmitter<boolean> = new EventEmitter();
  	@Output() cancelClicked = new EventEmitter<void>();
	public routineName = "ScdMdiWin";



  // Window Management Properties (read from service)
  windows: WindowInfo[] = [];
  tabGroups: TabGroup[] = [];
  activeGroupId: string = '';
  isDarkTheme = false;
  contextMenuVisible = false;
  contextMenuX = 0;
  contextMenuY = 0;

  private windowsSubscription!: Subscription;
  private tabGroupsSubscription!: Subscription;
  private componentConfigChangeEvent!: Subscription;
  private dragData: { windowId: string, startX: number, startY: number } | null = null;
  private resizeData: { windowId: string, startX: number, startY: number } | null = null;

  // Original Properties
  public paramConfig;
  public title = '';
  public isPhonePortrait = false;
  
  public alignment: TabAlignment = 'start';
  public masterParams;
  public componentConfig: componentConfigDef;
  public PDFfileName = this.title + ".PDF";
  public routineAuth = 'ScdMdiWin';
  public compSelector = 'app-scd-mdi-win';
  public visibleOK_BTNS = true;
  public help_1Config: componentConfigDef;
  public helpOpened = false;
  public isEditMode: boolean = true;

  constructor(
    public router: Router,
    public responsive: BreakpointObserver,
    private starNotify: StarNotifyService,
    private windowManager: WindowManagerService,
    public starServices: starServices,
    private cdr: ChangeDetectorRef,
	private dialogService: DialogService
  ) {
    this.router = router;
    this.title = this.starServices.getNLS([], "scd_appboard.scd_appboard.component_title", "");
    this.paramConfig = getParamConfig();
    this.componentConfig = new componentConfigDef();
    //if (this.visibleOK_BTNS)
      this.componentConfig.showToolBar = !this.visibleOK_BTNS;
    this.handleComponentConfig(this.componentConfig);
  }
  @Output() setComponentConfig_Output: EventEmitter<any> = new EventEmitter();
  @Input() public set detail_Input(form: any) {}
 
  ngOnInit(): void {
    console.log('[WINDOW-DEBUG] ngOnInit - Component initializing');
    
    this.starServices.actOnParamConfig(this, this.routineName);
    this.responsive
      .observe([Breakpoints.HandsetPortrait])
      .subscribe((state: BreakpointState) => {
        this.isPhonePortrait = false;
        if (state.matches) {
          this.isPhonePortrait = true;
        }
      });
    this.componentConfigChangeEvent = this.starNotify.subscribeEvent<componentConfigDef>('componentConfigDef', componentConfig => {
      if (componentConfig.eventFrom != this.compSelector) {
        if (componentConfig.eventTo.includes(this.compSelector) || componentConfig.eventTo.includes('any')) {
          this.handleComponentConfig(componentConfig);
        }
      }
    });
    this.initComponents();

    // Window Management initialization
    this.windowsSubscription = this.windowManager.windows$.subscribe(windows => {
      this.windows = windows;
      this.cdr.detectChanges();
    });

    this.tabGroupsSubscription = this.windowManager.tabGroups$.subscribe(groups => {
      this.tabGroups = groups;
      if (groups.length > 0 && !this.activeGroupId) {
        this.activeGroupId = groups[0].id;
      }
      this.cdr.detectChanges();
    });
  }

  ngAfterViewInit(): void {
    this.starServices.setRTL();
    if (this.tabGroups.length > 0 && !this.activeGroupId) {
      this.activeGroupId = this.tabGroups[0].id;
    }
  }

  async initComponents() {
    // Original init logic
  }

  ngOnDestroy(): void {
    if (typeof this.componentConfigChangeEvent !== 'undefined') {
      this.componentConfigChangeEvent.unsubscribe();
    }
    if (this.windowsSubscription) {
      this.windowsSubscription.unsubscribe();
    }
    if (this.tabGroupsSubscription) {
      this.tabGroupsSubscription.unsubscribe();
    }
    this.windowManager.closeAllWindows();
  }
	//public onComponentConfig_Output(ComponentConfig) 
	//{
	//	this.setComponentConfig_Output.emit(ComponentConfig);
	//}
  @Input() public set setComponentConfig_Input(ComponentConfig: componentConfigDef) {
    this.handleComponentConfig(ComponentConfig);
  }

  public handleComponentConfig(ComponentConfig: any) {
    if (this.paramConfig.DEBUG_FLAG) console.log("ComponentConfig:ScdAppboardComponent:", ComponentConfig);
    if (typeof ComponentConfig !== "undefined") {
      this.componentConfig = this.starServices.setComponentConfig(ComponentConfig, this.componentConfig);
	  this.WHEN_NOTIFY(ComponentConfig);
      if (ComponentConfig.masterParams != null) {
        // Handle master params if needed
      }
    }
  }
   async WHEN_NOTIFY(ComponentConfig){
   if (ComponentConfig.masterParams != null)
    {
      let masterParams = ComponentConfig.masterParams;
      console.log("masterParams:", masterParams)
      let winId= '';
	  let shouldOpenOutside = false; 
      if (masterParams.MAXIMIZED == 'Y')
        shouldOpenOutside = true; 
      if (masterParams.MDI_ID != null)
      winId = masterParams.MDI_ID;
    console.log("winId:", winId)
      if (winId != '' ){
          this.openWin(winId+'', masterParams, shouldOpenOutside);
      }
    }
    
  }
  // ===== TRACK BY FUNCTIONS =====

  trackGroup(index: number, group: TabGroup): string {
    return group.id;
  }

  // ===== HOST LISTENERS =====

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.dragData) {
      const window = this.windows.find(w => w.id === this.dragData!.windowId);
      if (window && !window.isMaximized) {
        const deltaX = event.clientX - this.dragData.startX;
        const deltaY = event.clientY - this.dragData.startY;
        window.left = Math.max(0, (window.left || 0) + deltaX);
        window.top = Math.max(0, (window.top || 0) + deltaY);
        this.dragData.startX = event.clientX;
        this.dragData.startY = event.clientY;
        this.windowManager['windowsSubject'].next([...this.windows]);
      }
    }

    if (this.resizeData) {
      const window = this.windows.find(w => w.id === this.resizeData!.windowId);
      if (window && !window.isMaximized) {
        const deltaX = event.clientX - this.resizeData.startX;
        const deltaY = event.clientY - this.resizeData.startY;
        window.width = Math.max(200, (window.width || 800) + deltaX);
        window.height = Math.max(150, (window.height || 600) + deltaY);
        this.resizeData.startX = event.clientX;
        this.resizeData.startY = event.clientY;
        this.windowManager['windowsSubject'].next([...this.windows]);
      }
    }
  }

  @HostListener('document:mouseup')
  onMouseUp(): void {
    this.dragData = null;
    this.resizeData = null;
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.contextMenuVisible = false;
  }


//////
  

   // ===== NEW: Tab-based methods =====
getComponentToRender(shapeType: string): any {
    switch (shapeType) {
		
	case '1':
		return ScdDisplayScdScdDisplayDiagramDiagramComponent;
		
	case '2':
		return ScdApplicationUsersManagementComponent;
		
	case '3':
		return ScdSymbolfactoryplusComponent;
		
	case '4':
		return ScdApplicationTagsComponent;
		
	case '5':
		return ScdApplicationDisplayComponent;
		
	case '6':
		return ScdOpcuaServerDefinitionComponent;
		
	case '7':
		return ScdApplicationLogManagementComponent;
	
      default:
        return null;
    }

  }

  // ===== GROUP TABS MANAGEMENT =====

  onGroupTabSelect(event: any): void {
    let groupId: string | null = null;
    
    if (event && event.index !== undefined) {
      const index = event.index;
      if (this.tabGroups[index]) {
        groupId = this.tabGroups[index].id;
      }
    } else if (event && event.tab) {
      const group = this.tabGroups.find(g => g.title === event.tab.title);
      if (group) {
        groupId = group.id;
      }
    }
    
    if (groupId) {
      this.activeGroupId = groupId;
    }
  }

  closeGroup(groupId: string, event?: MouseEvent): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    this.windowManager.removeGroup(groupId);
    if (this.activeGroupId === groupId) {
      const remainingGroups = this.tabGroups.filter(g => g.id !== groupId);
      this.activeGroupId = remainingGroups.length > 0 ? remainingGroups[0].id : '';
    }
  }

  // ===== GET WINDOWS FOR GROUP =====

  getWindowsForGroup(groupId: string): WindowInfo[] {
    return this.windowManager.getWindowsForGroup(groupId);
  }

  // ===== WINDOW MANAGEMENT METHODS =====

     openWin(winId: string, masterParams?: any, openOutsideContainer: boolean = false): void {
  console.log("openWin:masterParams:", masterParams);
  let viewMode: 'edit';
  let MENU_ID = null;
  let WindowID = winId;
  let title = "Window " + winId;
  
  if (typeof masterParams != "undefined") {
    viewMode = masterParams.action;
    MENU_ID = masterParams.MENU_ID;
    WindowID = masterParams.Id + "_" + masterParams.Item;
    title = masterParams.Item;
  }
  
  const componentConfig = new componentConfigDef();
  componentConfig.masterParams = {
    data: {
      MENU_ID: MENU_ID,
	  masterParams:masterParams,
      viewMode: viewMode
    },
  isEditMode: this.isEditMode 
  };

  let componentToRender = this.getComponentToRender(winId);
  console.log("openWin:componentToRender:", componentToRender);
  
  if (!componentToRender) {
    console.error("No component found for shapeType:", winId);
    return;
  }
  
  // Check if window already exists
  const existingWindow = this.windows.find(w => w.id === WindowID);
  
  if (existingWindow) {
    console.log("openWin: Window already exists, bringing to front:", WindowID);
    
    // If window exists, bring it to front and update its inputs
    this.windowManager.bringToFront(WindowID);
    this.windowManager.activateWindow(WindowID);
    
    // Update the component's inputs if needed
    if (existingWindow.componentInstance) {
      const config = new componentConfigDef();
      config.masterParams = {
        data: {
          MENU_ID: MENU_ID,
          masterParams: masterParams,
          viewMode: viewMode
        }
      };
      // Update the component's input
      existingWindow.componentInstance.setComponentConfig_Input = config;
    }
    return;
  }
  
  // Window doesn't exist, create new one
  const outputs = {
    setComponentConfig_Output: (config: any) => {
      console.log('Received componentConfig from child in openWin:', config);
    }
  };
  
  // NEW: Handle window placement based on flag
  if (openOutsideContainer) {
    this.windowManager.openWindow({
      id: WindowID,
      title: title,
      component: componentToRender,
      inputs: {
        setComponentConfig_Input: componentConfig
      },
      outputs: outputs, // <-- ADD OUTPUTS
      width: window.innerWidth,
      height: window.innerHeight,
      left: 0,
      top: 0,
      outsideContainer: true,
      isMaximized: true
    });
  } else {
    // Existing logic - open inside container
    if (this.tabGroups.length > 0 && this.activeGroupId) {
      this.windowManager.addWindowToGroup(this.activeGroupId, {
        id: WindowID,
        title: title,
        component: componentToRender,
        inputs: {
          setComponentConfig_Input: componentConfig
        },
        outputs: outputs // <-- ADD OUTPUTS
      });
    } else {
      this.windowManager.openWindow({
        id: WindowID,
        title: title,
        component: componentToRender,
        inputs: {
          setComponentConfig_Input: componentConfig
        },
        outputs: outputs, // <-- ADD OUTPUTS
        width: 900,
        height: 650
      });
    }
  }
}

  createTabGroup(title: string): void {
    const groupId = this.windowManager.createTabGroup(title || 'New Tab Group', []);
    this.activeGroupId = groupId;
  }


  addWindowToGroup(groupId: string): void {
    const id = "win_" + Date.now();
    const componentConfig = new componentConfigDef();
    componentConfig.masterParams = {
      data: {
        DIAGRAM_ID: id,
        viewMode: 'edit'
      }
    };

    this.windowManager.addWindowToGroup(groupId, {
      id: id,
      title: "Window " + (this.getWindowsForGroup(groupId).length + 1),
      component: ScdDisplayScdScdDisplayDiagramDiagramComponent,
      inputs: { 
        setComponentConfig_Input: componentConfig 
      }
    });
  }

  closeAllWindows(): void {
    this.windowManager.closeAllWindows();
    this.activeGroupId = '';
  }


async onCloseWindow(windowId: string): Promise<void> {
  console.log('onCloseWindowDebug:onCloseWindow called for windowId:', windowId);
  
  // Check if window has unsaved changes
  const hasChanges = await this.windowManager.checkWindowHasUnsavedChanges(windowId);
  console.log('onCloseWindowDebug:windowId:', windowId, 'hasChanges:', hasChanges);
  
  if (hasChanges) {
    // Show confirmation dialog
    this.showCloseConfirmationDialog(windowId);
  } else {
    // Close immediately
    this.windowManager.closeWindow(windowId);
  }
}
private showCloseConfirmationDialog(windowId: string): void {
  console.log('showCloseConfirmationDialog: Opening dialog for window:', windowId);
  
  const dialog = this.dialogService.open({
    title: 'Unsaved Changes',
    content: 'You have unsaved changes. What would you like to do?',
    actions: [
      { 
        text: 'Save', 
        themeColor: 'primary'
      },
      { 
        text: "Don't Save",
        themeColor: 'base'
      },
      { 
        text: 'Cancel',
        themeColor: 'base'
      }
    ],
    width: 450,
    minWidth: 300
  });

  // Subscribe to the result of the dialog
  dialog.result.subscribe((result: any) => {
    console.log('showCloseConfirmationDialog: Dialog result:', result);
    
    // Check the text property of the action
    if (result && result.text === 'Save') {
      console.log('showCloseConfirmationDialog: User selected Save');
      this.handleSaveAction(windowId);
    } else if (result && result.text === "Don't Save") {
      console.log('showCloseConfirmationDialog: User selected Dont Save');
      this.windowManager.closeWindow(windowId);
    } else {
      // Cancel or closed without action
      console.log('showCloseConfirmationDialog: User cancelled or closed dialog');
    }
  });
}
private async handleSaveAction(windowId: string): Promise<void> {
    console.log('handleSaveAction: Starting save for window:', windowId);

    try {
      // Get the window from the windows array
      const window = this.windows.find(w => w.id === windowId);

      if (!window) {
        console.error('handleSaveAction: Window not found:', windowId);
        return;
      }

      // Get the component instance stored in the window
      const componentInstance = window.componentInstance;

      if (!componentInstance) {
        console.error('handleSaveAction: No component instance for window:', windowId);
        return;
      }

      console.log('handleSaveAction: Sending masterSaved to component:', componentInstance.constructor?.name);

      // Create a new componentConfig with masterSaved = true
      // This will trigger the @Input() setter in the child component
      const config = new componentConfigDef();
      config.masterSaved = true;

      // Assign to the component's setComponentConfig_Input setter
      // This calls handleComponentConfig which detects masterSaved and calls saveChanges
      componentInstance.setComponentConfig_Input = config;

      console.log('handleSaveAction: masterSaved sent to component');

      // Wait a moment for the save to complete
      // The component will emit isDirty = false via componentConfigChanged when done
      await this.starServices.sleep(500);

      // Close the window after save
      console.log('handleSaveAction: Closing window');
      this.windowManager.closeWindow(windowId);

    } catch (error) {
      console.error('handleSaveAction: Error during save:', error);
    }
  }
async saveWindowChanges(windowId: string): Promise<void> {
  const window = this.windows.find(w => w.id === windowId);
  if (!window) return;
  
  // Update the componentConfig to trigger save
  if (window.inputs && window.inputs.setComponentConfig_Input) {
    window.inputs.setComponentConfig_Input.masterSaved = true;
    // The component will handle the save via its handleComponentConfig method
  }
}
  bringToFront(windowId: string): void {
    this.windowManager.bringToFront(windowId);
  }

  activateFloatingWindow(windowId: string): void {
    this.windowManager.bringToFront(windowId);
    this.windowManager.activateWindow(windowId);
  }

  activateGroupWindow(groupId: string, windowId: string): void {
    this.windowManager.activateGroupWindow(groupId, windowId);
  }

  minimizeWindow(windowId: string): void {
    const windows = this.windowManager.windows;
    const window = windows.find(w => w.id === windowId);
    if (window) {
      window.isMinimized = !window.isMinimized;
      if (window.isMinimized) {
        window.height = 30;
      } else {
        window.height = window.innerHeight || 600;
      }
      this.windowManager['windowsSubject'].next([...windows]);
    }
  }

  maximizeWindow(windowId: string): void {
    this.windowManager.toggleMaximize(windowId);
  }

  getTotalWindowCount(): number {
    return this.windowManager.getTotalWindowCount();
  }

  // ===== DRAG AND DROP HANDLERS =====

  onDragStart(event: { windowId: string, event: MouseEvent }): void {
    const window = this.windows.find(w => w.id === event.windowId);
    if (window && !window.isMaximized) {
      this.dragData = {
        windowId: event.windowId,
        startX: event.event.clientX,
        startY: event.event.clientY
      };
      event.event.preventDefault();
      event.event.stopPropagation();
    }
  }

  onResizeStart(event: { windowId: string, event: MouseEvent }): void {
    const window = this.windows.find(w => w.id === event.windowId);
    if (window && !window.isMaximized) {
      this.resizeData = {
        windowId: event.windowId,
        startX: event.event.clientX,
        startY: event.event.clientY
      };
      event.event.preventDefault();
      event.event.stopPropagation();
    }
  }

  onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.contextMenuVisible = true;
    this.contextMenuX = event.clientX;
    this.contextMenuY = event.clientY;
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
  }

  // ===== ORIGINAL EVENT HANDLERS =====

  public ON_CLICK_OK(event) {
    this.componentConfig = new componentConfigDef();
    this.componentConfig.masterSaved = true;
    this.handleComponentConfig(this.componentConfig);
  }

  public ON_CLICK_CANCEL(event) {
    this.cancelClicked.emit();
  }

  public ON_CLICK_HELP(event) {
    this.helpOpened = true;
  }
menuItems = [
  {
    text: 'Tile Windows in Group',
    icon: 'window-tile',
    data: { action: 'tile-group' }
  },
  {
    text: 'Cascade Windows in Group',
    icon: 'window-cascade',
    data: { action: 'cascade-group' }
  },
  {
    text: 'Tile All Windows',
    icon: 'window-tile',
    data: { action: 'tile-all' }
  },
  {
    text: 'Cascade All Windows',
    icon: 'window-cascade',
    data: { action: 'cascade-all' }
  },
  {
    text: 'Close All',
    icon: 'close',
    data: { action: 'close-all' }
  }
];

// Update the menu click handler
onMenuItemClick(event: any): void {
  const action = event.data?.action;
  
  switch (action) {
    case 'tile-group':
      this.tileWindowsInGroup();
      break;
    case 'cascade-group':
      this.cascadeWindowsInGroup();
      break;
    case 'tile-all':
      this.tileAllWindows();
      break;
    case 'cascade-all':
      this.cascadeAllWindows();
      break;
    case 'close-all':
      this.closeAllWindows();
      break;
    default:
      console.warn('Unknown menu action:', action);
  }
}
tileWindowsInGroup(): void {
  if (this.activeGroupId) {
    this.windowManager.tileWindows(this.activeGroupId);
  } else {
    console.warn('No active group to tile');
  }
}

cascadeWindowsInGroup(): void {
  if (this.activeGroupId) {
    this.windowManager.cascadeWindows(this.activeGroupId);
  } else {
    console.warn('No active group to cascade');
  }
}

// All windows tile/cascade (floating windows only)
tileAllWindows(): void {
  this.windowManager.tileWindows(); // No groupId = floating windows only
}

cascadeAllWindows(): void {
  this.windowManager.cascadeWindows(); // No groupId = floating windows only
}


tileWindows(): void {
  this.windowManager.tileWindows();
}

cascadeWindows(): void {
  this.windowManager.cascadeWindows();
}
onComponentConfig_Output(event: { windowId: string, componentConfig: any }): void {
  console.log('onCloseWindowDebug:onComponentConfig_Output called:', event);
  if (event && event.componentConfig) {
    // Update the window's dirty state in the service
    this.windowManager.updateWindowDirtyState(
      event.windowId, 
      event.componentConfig.isDirty === true
    );
	if (event.componentConfig.parentClose == true){
      this.onCloseWindow(event.windowId);
    }
    
    // Also update the local window object
    const window = this.windows.find(w => w.id === event.windowId);
    if (window) {
      window.isDirty = event.componentConfig.isDirty === true;
    }
  }
	this.setComponentConfig_Output.emit(event.componentConfig);
}
	trackWindow(index: number, window: WindowInfo): string {
  return window.id;
}
  public toggleMode(): void {
  this.isEditMode = !this.isEditMode;

  for (const window of this.windows) {
    const instance: any = (window as any).componentInstance;
    if (!instance || !('setComponentConfig_Input' in instance)) {
      continue;
    }
    const cfg = new componentConfigDef();
    cfg.masterParams = {
      isEditMode: this.isEditMode
      // Deliberately no MDI_ID, no MAXIMIZED, no action → no re-open
    } as any;
    try {
      instance.setComponentConfig_Input = cfg;
    } catch (err) {
      console.warn('[toggleMode] push failed for window', window.id, err);
    }
  }
}
		
	 //      this.scd-scd-display-diagram0_0Config = new componentConfigDef();

	 //      this.scd_scd_display_diagram0_0Config = ComponentConfig;
 
		
	 //      this.scd-application-users-management1_1Config = new componentConfigDef();

	 //      this.scd_application_users_management1_1Config = ComponentConfig;
 
		
	 //      this.scd-symbolfactoryplus2_2Config = new componentConfigDef();

	 //      this.scd_symbolfactoryplus2_2Config = ComponentConfig;
 
		
	 //      this.scd-application-tags3_3Config = new componentConfigDef();

	 //      this.scd_application_tags3_3Config = ComponentConfig;
 
		
	 //      this.scd-application-display4_4Config = new componentConfigDef();

	 //      this.scd_application_display4_4Config = ComponentConfig;
 
		
	 //      this.scd-opcua-server-definition5_5Config = new componentConfigDef();

	 //      this.scd_opcua_server_definition5_5Config = ComponentConfig;
 
		
	 //      this.scd-application-log-management6_6Config = new componentConfigDef();

	 //      this.scd_application_log_management6_6Config = ComponentConfig;
 
	}
