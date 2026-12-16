import { Component, Input, Output, OnInit, OnDestroy, ViewChild, Renderer2,EventEmitter,ViewEncapsulation } from '@angular/core';
import { FormGroup, FormControl, Validators ,FormBuilder} from '@angular/forms';
import { AddEvent, GridComponent } from '@progress/kendo-angular-grid';
import { groupBy, GroupDescriptor  } from '@progress/kendo-data-query';

import { process, State } from '@progress/kendo-data-query';
import { DataStateChangeEvent, GridDataResult ,RowClassArgs} from '@progress/kendo-angular-grid';

import { starServices } from 'starlib';
import { Starlib1 } from '../../Starlib1';
import { StarNotifyService } from '../../../services/starnotification.service';

import { BreakpointObserver, Breakpoints, BreakpointState } from '@angular/cdk/layout';

import { IntlService } from "@progress/kendo-angular-intl";
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

import {   scdanimationScdAdgAnimations , componentConfigDef } from '@modeldir/model';

// must invalidate table KEY by adding Validators.required otherwise add new as detail in master/detail screen won't work
 const createFormGroup = (dataItem:any) => new FormGroup({
'ANIMATION_ID' : new FormControl(dataItem.ANIMATION_ID  , ) ,
'SHAPE_ID' : new FormControl(dataItem.SHAPE_ID  ,   Validators.required ) ,
'ENABLED' : new FormControl(dataItem.ENABLED  , ) ,
'ANIMATION_TYPE' : new FormControl(dataItem.ANIMATION_TYPE  ,   Validators.required ) 
});



const matches = (el:any, selector:any) => (el.matches || el.msMatchesSelector).call(el, selector);
declare function getParamConfig():any;
declare function setParamConfig(var1:any):any;
@Component({
  selector: 'app-scd-adg-animations',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './scd-adg-animations.component.html',
  standalone: false,
  styleUrls: ['./scd-adg-animations.component.scss'
],
  
  styles: [
    `.button-notification {
          padding: 10px 5px;
          font-size: 1em;
          color: #313536;
      }
      .kendo-pdf-export {
        font-family: "DejaVu Sans", "Arial", sans-serif;
        font-size: 12px;
      }
      `
    ]
})

export class ScdAnimationScdAdgAnimationsGridComponent implements OnInit,OnDestroy {
  @ViewChild(GridComponent) 
 
 public grid!: GridComponent;
 
 //@Input()    
 public showToolBar = true;
  public removedRec=[];
  public groups: GroupDescriptor[] = [];
  public view!: any[];
  public formGroup!: FormGroup; 
  private editedRowIndex!: number;
  private docClickSubscription: any;
  public isNew!: boolean;
  public isSearch!: boolean;
  public isChild: boolean = false;
  public isMaster: boolean = false;
  
  			public  isANIMATION_IDEnable : boolean = true; 
public  isSHAPE_IDEnable : boolean = true; 
public  isANIMATION_TYPEEnable : boolean = true; 

  
  public  isFilterable : boolean = false;
  public  isColumnMenu : boolean = false;
  public  gridHeight = "";

  public masterKeyArr = [];
  public masterKeyNameArr = [];
  private masterKey ="";
  private masterKeyName ="SHAPE_ID";
  private insertCMD = "INSERT_SCD_ANIMATION";
  private updateCMD = "UPDATE_SCD_ANIMATION";
  private deleteCMD =   "DELETE_SCD_ANIMATION";
  private getCMD = "GET_SCD_ANIMATION_QUERY";

  public  executeQueryresult:any;
  public title =  this.starServices.getNLS([],"SCD_ADG_ANIMATIONS.scdanimationScdAdgAnimations.component_title","Animations");
  public PDFfileName = this.title + ".PDF";
  public ExcelfileName = this.title + ".xlsx";
  public componentConfig: componentConfigDef;
  public componentConfig_output: componentConfigDef;
  public compTitleMsg =  "SCD_ADG_ANIMATIONS.scdanimationScdAdgAnimations";
  public editableMode = false;
  
  public WhereClause = "";
  public OrderByClause = "";

  public formattedWhere:any = null;
  public primarKeyReadOnlyArr = {isANIMATION_IDreadOnly : false , isSHAPE_IDreadOnly : false , isANIMATION_TYPEreadOnly : false};  
  public paramConfig;
  public createFormGroupGrid = createFormGroup;

  public FORM_TRIGGER_FAILURE:any;
  public NOTFOUND:any;
  public disableEmitSave = false;
  public disableEmitReadCompleted = false;
  public children = ["any"];
  public masterParams:any;
public isPhonePortrait = false;
public visibleANIMATION_ID = false;
public visibleSHAPE_ID = false;
public visibleENABLED = true;
public visibleANIMATION_TYPE = true;

public compSelector = 'app-scd-adg-animations';

  private Body:any =[];
  @Output() readCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() clearCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() saveCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() formValidationChangedOutput: EventEmitter<boolean> = new EventEmitter();
  @Output() setComponentConfig_Output: EventEmitter<any> = new EventEmitter();

    constructor(public starlib1: Starlib1,public router: Router,public intl: IntlService, public responsive: BreakpointObserver, private starNotify: StarNotifyService,   public starServices: starServices, private renderer: Renderer2) {
      this.router = router;
      this.paramConfig = getParamConfig();
      this.userLang =  this.paramConfig.userLang.toUpperCase() ;
      this.componentConfig = new componentConfigDef(); 
      //this.componentConfig.gridHeight =  "500";
      this.componentConfig.showTitle = true;
      this.componentConfig.queryable  = true;
      this.componentConfig.insertable = true;
      this.componentConfig.removeable = true;
      this.componentConfig.updateable = false;       
      this.componentConfig.showToolBar = true;
      this.componentConfig.enabled = true;
      this.title = this.componentConfig.title ? this.componentConfig.title :this.starServices.getNLS([],"SCD_ADG_ANIMATIONS.scdanimationScdAdgAnimations.component_title","Animations");
  }
  private componentConfigChangeEvent!: Subscription;
  public ngAfterViewInit() {
    this.starServices.setRTL();
    this.WHEN_NEW_FORM_INSTANCE();
  }
  public ngOnInit(): void {
      this.responsive
      .observe([Breakpoints.HandsetPortrait])
      .subscribe((state: BreakpointState) => {
        
        this.isPhonePortrait = false;
        if (state.matches) {
           this.isPhonePortrait = true;
        }
        
      });
    this.docClickSubscription = this.renderer.listen('document', 'click', this.onDocumentClick.bind(this));
    this.setlookupArrDef();
     // Subscribing the event.
    this.componentConfigChangeEvent = this.starNotify.subscribeEvent<componentConfigDef>('componentConfigDef', componentConfig => {
      if (componentConfig.eventFrom != this.compSelector) {
         if (componentConfig.eventTo.includes(this.compSelector)|| componentConfig.eventTo.includes("any"))  {
            this.handleComponentConfig(componentConfig);
         }
      }
   });
   

    //this.PRE_BLOCK();
    this.AttDwnUrl = this.starServices.SERVER_URL + "/api/att?action=download&username=" + this.starServices.sessionParams['USERNAME'].toLowerCase() + "&name=";
    
  
  

  }
  public gridData: any[] = [];
  public originalGridData: any[] = [];
  private gridDataCopy: any[] = [];
    public isDirty: boolean = false;

   onCellClose(event: any): void {
    // Watch form changes to update isDirty in componentConfig
    const hasChanges = this.hasDataChanged();
    
    if (this.isDirty !== hasChanges) {
      this.isDirty = hasChanges;
      this.componentConfig = new componentConfigDef();
      this.componentConfig.isDirty = this.isDirty;
      
      console.log('Grid dirty state changed:', this.isDirty);
      this.emitComponentConfig();
    }
  }
  private hasDataChanged(): boolean {
    if (!this.gridData || !this.originalGridData) {
      return false;
    }

    // Compare current data with original
    if (this.gridData.length !== this.originalGridData.length) {
      return true; // Rows added or deleted
    }

    // Deep compare each row
    for (let i = 0; i < this.gridData.length; i++) {
      const currentRow = JSON.stringify(this.gridData[i]);
      const originalRow = JSON.stringify(this.originalGridData[i]);
      
      if (currentRow !== originalRow) {
        return true; // Row changed
      }
    }

    return false; // No changes
  }

  private emitComponentConfig(): void {
  if (this.componentConfig) {
    this.componentConfig.eventFrom = this.compSelector;
    //this.componentConfig.eventTo = ['any'];
    console.log('onCloseWindowDebug:Emitting componentConfig:', this.componentConfig);
    this.setComponentConfig_Output.emit(this.componentConfig);
  }
}
    public ngOnDestroy(): void {
        this.docClickSubscription();
   // Unsubscribe the event once not needed.
    if (typeof this.componentConfigChangeEvent !== "undefined") this.componentConfigChangeEvent.unsubscribe();

    }

   callStarNotify(componentConfig:any) {
    componentConfig.eventFrom = this.compSelector;
    this.starNotify.sendEvent<componentConfigDef>('componentConfigDef', componentConfig);
  }

//Next part for filtering
   public state: State = {
  };
  
    public dataStateChange(state: DataStateChangeEvent): void {
      this.state = state;
      let out = process(this.executeQueryresult.data , this.state);
      this.grid.data = out;
  }

  @Input() public set detail_Input(grid: any) {
    if (typeof grid !== "undefined"){
      this.isSearch = true;
      this.executeQuery(grid);
      this.isChild = true;
    }
    /*
    if ( (grid.SHAPE_ID != "") &&   (typeof grid.SHAPE_ID != "undefined"))
    {
      this.masterKey = grid.SHAPE_ID;
      
      this.isSearch = true;
      this.executeQuery(grid);
      this.isChild = true;
      //this.showToolBar = false;
    }
    else
    {
      
      if (typeof this.grid != "undefined")
      {
        //this.isChild = false;
        this.grid.data = null;
        this.masterKey = "";
        
      }
    }
    */
  }

  public toggleFilter(): void {
    this.isFilterable = !this.isFilterable;
  }
  public toggleColumnMenu(): void {
    this.isColumnMenu = !this.isColumnMenu;
  }

  
  private gridInitialValues:any = new scdanimationScdAdgAnimations();   

  private addToBody(NewVal:any){
    this.Body.push(NewVal);
  }
  private onDocumentClick(e: any): void {
    if (this.formGroup)
      if (this.paramConfig.DEBUG_FLAG) console.log("debug:this.formGroup.valid:", this.formGroup.valid, this.formGroup);
 // Check if click is inside TimePicker popup or its "Set" button
    const isTimePickerPopup = matches(e.target, '.k-timepicker .k-popup, .k-timepicker .k-popup *, .k-time-list, .k-time-list *, .k-time-selection, .k-button');
    const isTimePickerSetButton = matches(e.target, '.k-timepicker .k-button, .k-timepicker .k-button *');

    if (!this.uploadimage && this.formGroup && this.formGroup.valid &&
        !matches(e.target, '#grid tbody *, #grid .k-grid-toolbar .k-button, .k-link') &&
        !isTimePickerPopup && !isTimePickerSetButton 
        && (this.editedRowIndex != null && typeof this.editedRowIndex != "undefined" ) ) {
        this.saveCurrent();
    }
    else if (typeof this.formGroup !== "undefined") {
      this.formGroup.markAllAsTouched();
      this.formValidationChangedOutput.emit(this.formGroup.valid)
    }
  }
  

  public addHandler(): void {
    if (this.paramConfig.DEBUG_FLAG) console.log("addHandler:this.gridInitialValues:", 
        {...this.gridInitialValues});
    this.isNew = true;
    if (this.isSearch != true){
      this.setInitialValues();
    }
    this.starServices.addHandler_grid(this)
    this.setRequired();

    this.editableMode = true;

  if (this.formGroup.valid == false) {
        this.formGroup.markAllAsTouched()
        //setTimeout(() => {
          this.formValidationChangedOutput.emit(this.formGroup.valid)
        //}, 100)
      }
  }
   public setInitialValues() {
   
   }
   public setRequired() {
   }

 async cellClickHandler(event:any ) {

  const name = 'ON_CLICK_' + event.column.field;
  if (typeof this[name] === 'function') {
    this[name](event);
  }

    if (event.isEdited || (this.formGroup && !this.formGroup.valid)) {
        return;
    }
    this.editableMode = false;
    if (this.isNew) {
        event.rowIndex += 1;
	this.editableMode = true;
    }
    if (!this.saveCurrent())
      return;
    this.formGroup = createFormGroup(event.dataItem);
    if (this.componentConfig.enabled && this.componentConfig.updateable) {
      this.editedRowIndex = event.rowIndex;
      this.grid.editRow(event.rowIndex, this.formGroup);
    }
    await this.ON_CLICK(this.formGroup.value, event.rowIndex);
    this.readCompletedOutput.emit(this.formGroup.value);

     let componentConfig = new componentConfigDef();
      let masterParams = {
        data: this.formGroup.value
      }

      let masterKeyArr = [this.formGroup.value['SHAPE_ID']];
      let masterKeyNameArr = ['SHAPE_ID'];
      //for (let i = 0; i < masterKeyNameArr.length; i++) {
      //  componentConfig.[masterKeyNameArr[i]] = masterKeyArr[i];
      //}
      componentConfig.masterKeyArr = masterKeyArr;
      componentConfig.masterKeyNameArr = masterKeyNameArr;
      componentConfig.masterReadCompleted = true;
      componentConfig.eventTo = this.children;
      componentConfig.masterParams = masterParams;
      //this.callStarNotify(componentConfig);
}


  public enterQuery (grid : GridComponent): void{
     this.editableMode = true;
    this.starServices.enterQuery_grid( grid, this);
  }
  

   async callBackFunction(data:any) {
    
      if (data.total === 0)
         return;

      let GridData:any;
      GridData = Object.assign([], this.grid.data);
      setTimeout(() => {
        for (let i = 0; i < GridData.data.length; i++) {
          this.POST_QUERY(GridData.data[i], i);
          if (this.att_arr.length != 0 || this.img_arr.length != 0 || this.svg_arr.length != 0) {
            this.starServices.callGetSaveAttachemts("fetch", GridData.data[i], this);
            this.starServices.att_img_populateArrs(GridData.data[i], this);
          }
        }
      }, 100)
      if (this.img_arr.length != 0){
        this.grid.data = [];
        await this.starServices.sleep(10);
        this.grid.data = GridData;
      }
      

      let componentConfig = new componentConfigDef();
      let masterParams = {
        data: GridData.data[0]
      }

      let masterKeyArr = [GridData.data[0]['SHAPE_ID']];
      let masterKeyNameArr = ['SHAPE_ID'];
      //for (let i = 0; i < masterKeyNameArr.length; i++) {
      //  componentConfig.[masterKeyNameArr[i]] = masterKeyArr[i];
      //}
      componentConfig.masterKeyArr = masterKeyArr;
      componentConfig.masterKeyNameArr = masterKeyNameArr;
      componentConfig.masterReadCompleted = true;
      componentConfig.eventTo = this.children;
      componentConfig.masterParams = masterParams;
      //this.callStarNotify(componentConfig);

   }
  public commonCallStarNotify(data:any) {
    //data = this.masterKeyArr;
    if (this.paramConfig.DEBUG_FLAG) console.log("commonCallStarNotify:data", data);
    let componentConfig = new componentConfigDef();
    let masterParams = {
      data: this.masterKeyArr
    }

       let masterKeyArr = [data['SHAPE_ID'],data['ANIMATION_TYPE'],data['ANIMATION_ID']];
      let masterKeyNameArr = ['SHAPE_ID','ANIMATION_TYPE','ANIMATION_ID'];
      //for (let i = 0; i < masterKeyNameArr.length; i++) {
      //  componentConfig.[masterKeyNameArr[i]] = masterKeyArr[i];
      //}
    
    componentConfig.masterKeyArr = masterKeyArr;
    componentConfig.masterKeyNameArr = masterKeyNameArr;
    componentConfig.masterReadCompleted = true;
    componentConfig.eventTo = this.children;
    componentConfig.masterParams = masterParams;
    //this.callStarNotify(componentConfig);


  }
   async  executeQuery (grid : GridComponent){
    this.PRE_QUERY(this.formGroup?.value ?? {});
   if (this.FORM_TRIGGER_FAILURE == true)
         return;
    if ( (this.WhereClause != "") && (this.isSearch != true) )
    {
      this.formattedWhere = this.WhereClause;
      this.isSearch = true;
    }
    if  (typeof this.grid == "undefined")
      await this.starServices.sleep(100)
    let formGroup = createFormGroup(this.gridInitialValues);
    let newGrid = {...grid}
    if ( (typeof grid !== "undefined") && (typeof grid.autoSize == "undefined") )
      this.starServices.removeNonValidColumns(newGrid,formGroup.value);
    this.starServices.executeQuery_grid( newGrid,this);
    if (this.paramConfig.DEBUG_FLAG) console.log("this.gridInitialValues:executeQuery:2:", 
        {...this.gridInitialValues});
    this.editableMode = false;
  } 


  async callBackPost_Save( NewVal:any) {
      if (this.FORM_TRIGGER_FAILURE)
      {
         this.starServices.endTrans(this, false);
         return;
      }
      this.FORM_TRIGGER_FAILURE = false;
      let GridData:any;
      this.commonCallStarNotify(NewVal);
      GridData = Object.assign([], this.grid.data);
      let i = 0;
      while (i < GridData.data.length) {
         let query = GridData.data[i]._QUERY_DONE;
         if (typeof query !== "undefined") {
         let myArray = query.split("_");
         if (myArray[0] == "INSERT"){
           await this.POST_INSERT(GridData.data[i], i);
         }else if (myArray[0] == "UPDATE"){
           await this.POST_UPDATE(GridData.data[i], i);
         }
       
         if (this.FORM_TRIGGER_FAILURE){
            this.starServices.endTrans(this, false);
            return;
         }
       }
       delete GridData.data[i]._QUERY_DONE;
         i++;
      }

      if (!this.FORM_TRIGGER_FAILURE) {
        //this.KEY_COMMIT();
        this.starServices.endTrans(this, true);
      }


   }

   async saveChanges(grid: GridComponent) {
    
    //await this.KEY_COMMIT();
    this.FORM_TRIGGER_FAILURE = false;
      

       let GridData:any;
       if (!this.saveCurrent())
          return;
       GridData = Object.assign([], this.grid.data);
       if (typeof GridData.data !== "undefined") {
        let i = 0;
        while (i < GridData.data.length) {
            let query = GridData.data[i]._QUERY;
            if (typeof query !== "undefined") {
            let myArray = query.split("_");
            if (myArray[0] == "INSERT"){
              await this.PRE_INSERT(GridData.data[i], i);
            }else if (myArray[0] == "UPDATE"){
              await this.PRE_UPDATE(GridData.data[i], i);
            }
          
            if (this.FORM_TRIGGER_FAILURE){
              this.starServices.endTrans(this, false);
              return;
            }
          }
            i++;
        }
       }
      if (this.removedRec.length > 0){
        for (let i =0; i<this.removedRec.length;i++ ){
          await this.POST_DELETE(this.removedRec[i]);
        }
        this.removedRec.length = 0;
      }
      if (!this.FORM_TRIGGER_FAILURE) {
        //this.KEY_COMMIT();
        this.starServices.endTrans(this, true);
      }
    await this.KEY_COMMIT();
    if (this.FORM_TRIGGER_FAILURE == true){
      this.starServices.endTrans(this, false);
       return;
    }
    this.starServices.callGetSaveAttachemts("save","",this);
    this.starServices.saveChanges_grid(grid, this);
 }


  public cancelHandler(): void {
    this.starServices.cancelHandler_grid( this);
    if (typeof this.formGroup == "undefined") {
      this.formValidationChangedOutput.emit(true)
    }
  }
   async fetchLookupsCallBack() {
    if (this.paramConfig.DEBUG_FLAG) console.log("this.lookupArrDef:", this.lookupArrDef)
    

   }

  private closeEditor(): void {
    this.starServices.closeEditor_grid(this);
  }

public saveCurrent() {
    if (typeof this.formGroup !== "undefined") {
      if (this.formGroup.valid == false) {
        let invalid = this.starServices.getInvalidControls_grid(this);
        this.FORM_TRIGGER_FAILURE = true;
        //this.starServices.endTrans(this, false);
        return false;
      }
    }
    if (typeof this.formGroup !== "undefined") {
        this.formGroup.markAllAsTouched();
        this.formValidationChangedOutput.emit(this.formGroup.valid)
      }
  this.starServices.saveCurrent_grid( this);
  return true;
}


   async removeHandler(sender:any ) {
    
    if (typeof this.formGroup !== "undefined") {
      await this.PRE_DELETE(this.formGroup.value);
      if (this.FORM_TRIGGER_FAILURE == true) {
        this.Body=[];
        this.starServices.endTrans(this, false);
        this.cancelHandler();
        this.executeQuery(this.grid);
        return;
      }
      this.starServices.removeHandler_grid(sender, this);
      this.formGroup.markAllAsTouched()
      this.formValidationChangedOutput.emit(this.formGroup.valid)
    }
  }

public userLang = "EN" ; 
public lookupArrDef:any =[];
public setlookupArrDef(){
this.lookupArrDef =[];
 if (this.lookupArrDef.length > 0)
   this.starServices.fetchLookups(this, this.lookupArrDef);
}


public printScreen(){
  window.print();
}
public onComponentConfig_Output(ComponentConfig)
  {
    if (typeof ComponentConfig !== 'undefined'){
      this.WHEN_OUTPUT(ComponentConfig);
    }
  }
async WHEN_OUTPUT(ComponentConfig){
    
}
   public handleComponentConfig(ComponentConfig:any) {

      if (typeof ComponentConfig !== "undefined") {
         if (this.paramConfig.DEBUG_FLAG) console.log("ScdAnimationScdAdgAnimationsGrid ComponentConfig:", ComponentConfig);
         this.componentConfig = this.starServices.setComponentConfig(ComponentConfig, this.componentConfig);
         this.WHEN_NOTIFY(ComponentConfig);
         if (ComponentConfig.gridHeight != null)
            this.gridHeight = ComponentConfig.gridHeight;

         if (ComponentConfig.showToolBar != null)
            this.showToolBar = ComponentConfig.showToolBar;

         if (ComponentConfig.isMaster == true) {
            this.isMaster = true;
         }


         if (ComponentConfig.masterSaved != null) {
            this.saveChanges(this.grid);
            ComponentConfig.masterSaved = null;
         }
        
         if (ComponentConfig.masterKey != null) {

            this.masterKey = ComponentConfig.masterKey;
         }
         if (ComponentConfig.masterKeyArr != null) {
            this.masterKeyArr = ComponentConfig.masterKeyArr;
         }
         if (ComponentConfig.masterKeyNameArr != null) {
            this.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         }
          if (ComponentConfig.newRec != null) {
            if (this.componentConfig.insertable){
              this.addHandler();
            }
         }
        if (ComponentConfig.masterParams != null) {
          this.masterParams = ComponentConfig.masterParams;
        }


         if (ComponentConfig.isChild == true) {
            this.isChild = true;

         }

         if (ComponentConfig.formattedWhere != null) {
            this.formattedWhere = ComponentConfig.formattedWhere;
            this.isSearch = true;
            this.executeQuery(this.grid);

         }
         if (ComponentConfig.clearComponent == true) {
            this.cancelHandler();
            this.grid.cancel;
            this.grid.data = [];
            this.Body = [];
         }
         if (ComponentConfig.clearScreen == true) {
            this.grid.data = [];
         }

	 if (ComponentConfig.masterReadCompleted != null) {
            if (typeof this.grid !== "undefined") {
              this.isSearch = false;
              this.isChild = true;
               this.executeQuery(this.grid)
            }
          }
      if (ComponentConfig.languageChanged != null) {
        if (this.userLang != ComponentConfig.languageChanged) {
          this.userLang =  ComponentConfig.languageChanged;
          this.setlookupArrDef();
        }
      }
      

      }

   }
   @Input() public set setComponentConfig_Input(ComponentConfig: componentConfigDef) {
      this.handleComponentConfig(ComponentConfig);

   }
public hiddenColumns: string[] = [];
public disabledColumns: string[] = [];
async WHEN_NOTIFY(ComponentConfig){
    if (ComponentConfig.masterParams != null) {
      let masterParams = ComponentConfig.masterParams;
      console.log("WHEN_NOTIFY:ComponentConfig.masterParams:", ComponentConfig.masterParams)
      if (masterParams.data.action == "onChange") {
        let changed = this.hasAnimationChanged(masterParams.data.table,masterParams.data.changedRow, this.defaultData);
        console.log("WHEN_NOTIFY:changed:",changed, "table:",masterParams.data.table,
          "changedRow:", JSON.stringify(masterParams.data.changedRow), "defaultData:", JSON.stringify(this.defaultData))
        const targetType = masterParams.data.ANIMATION_TYPE;
        let ENABLED;
        if (changed)
          ENABLED = "Y";
        else
          ENABLED = "N";

        const currentRows: any[] = (this.grid.data as any)?.data ?? [];
        const rowIndex = currentRows.findIndex(r => r.ANIMATION_TYPE === targetType);
        if (rowIndex === -1) return;
        this.editedRowIndex  = rowIndex;
        currentRows[rowIndex]['ENABLED'] = ENABLED;
        let updatedRow = currentRows[rowIndex];
        console.log("WHEN_NOTIFY:updatedRow:",updatedRow,"rowIndex:",rowIndex, "ENABLED:",ENABLED, "changed:",changed);
        updatedRow['_QUERY'] = this.updateCMD;
        this.formGroup = createFormGroup(updatedRow);
        this.formGroup.markAsDirty();
        

        this.editedRowIndex = rowIndex;
        (this.grid.data as any).data = currentRows;

        
         console.log("WHEN_NOTIFY:currentRows:", currentRows)
      }

      this.shapeType = ComponentConfig.masterParams.data.SHAPE_TYPE;

      console.log("Text masterParams:", masterParams)

      if (masterParams.data.action == "open" && this.SHAPE_ID == null) {
        setTimeout(() => {
          this.isSearch = true;
          let form: any = {};
          form.SHAPE_ID = masterParams.data.SHAPE_ID;
          this.SHAPE_ID = masterParams.data.SHAPE_ID
          console.log("User masterParams:",
            masterParams.data.DIAGRAM_ID, masterParams, form, "this.isSearch:", this.isSearch)
          this.executeQuery(form);

        }, 300);
      }
    }
}
async WHEN_NEW_FORM_INSTANCE(){
   // 	if (!this.isChild){
// this.executeQuery(this.grid);
// 	}
const config = new componentConfigDef();
 let hideComponents = [2];
 config.hideComponents =hideComponents;
  this.setComponentConfig_Output.emit(config);

}
async KEY_COMMIT(){
   

}
  async ON_CLICK(formGroup:any, P_INDEX:any){
     let typesArr =[{
    animationType:"Visibility",
    tab:2},
    {animationType:"Fill",
    tab:3},
    {animationType:"Rotation",
    tab:4},
    {animationType:"Width",
    tab:5},
    {animationType:"Height",
    tab:6},
    {animationType:"Color",
    tab:7},
    {animationType:"Touch",
    tab:8},
    {animationType:"Hyperlink",
    tab:9},    
    {animationType:"Vertical Slider",
    tab:10},
    {animationType:"Horizontal Slider",
    tab:11},            
    {animationType:"Vertical Position",
    tab:12},
    {animationType:"Horizontal Position",
    tab:13},
  ]
  
  console.log("ON_CLICK:formGroup:", formGroup, "P_INDEX:", P_INDEX);
  let animationType = formGroup['ANIMATION_TYPE'];
  let tab = typesArr.find(x => x.animationType === animationType)?.tab;
  console.log("ON_CLICK:animationType:", animationType,  "tab:", tab);
  const config = new componentConfigDef();
  let hideComponents = [];
  hideComponents.push( tab);
  console.log("ON_CLICK:animationType:", animationType,  "tab:", tab,"hideComponents:", hideComponents);
    config.hideComponents =hideComponents;
  this.setComponentConfig_Output.emit(config);

}
   async PRE_INSERT(formGroup:any, P_INDEX:any){
     

}
async PRE_UPDATE(formGroup:any, P_INDEX:any){
   

}
async PRE_DELETE(formGroup:any){
   
}

async POST_DELETE(formGroup:any){
   
}

async POST_INSERT(formGroup:any, P_INDEX:any){
   
}
async POST_UPDATE(formGroup:any, P_INDEX:any){
   
}
async PRE_QUERY(formGroup:any){
  


 
}
async POST_QUERY(formGroup:any, P_INDEX:any){
  if (P_INDEX == 0 ){
  let body =[];
 let whereClause = "SCREEN_NAME = 'SCD_ANIMATION' order by  REC_NUM ";

  let newVal:any ={
    "_QUERY": "GET_SCD_SHAPE_DEFAULTS_QUERY",
      "_WHERE": whereClause
  }
  body.push(newVal)
  
/*
  whereClause = "SHAPE_ID = '" + formGroup.SHAPE_ID + "' order by  ANIMATION_TYPE ";
  newVal ={
    "_QUERY": "GET_SCD_ANIMATION_EXPRESSION_QUERY",
      "_WHERE": whereClause
  }
  body.push(newVal)

  newVal ={
    "_QUERY": "GET_SCD_ANIMATION_RANGE_QUERY",
      "_WHERE": whereClause
  }
  body.push(newVal)

  newVal ={
    "_QUERY": "GET_SCD_ANIMATION_TOUCH_QUERY",
      "_WHERE": whereClause
  }
  body.push(newVal)

  newVal ={
    "_QUERY": "GET_SCD_ANIMATION_COLOR_SLOT_QUERY",
      "_WHERE": whereClause
  }
  body.push(newVal)
  */

    let data = await this.starServices.execSQLBody(this, body, "");
    if (this.paramConfig.DEBUG_FLAG) console.log("POST_QUERY:data[0].data:", JSON.stringify( data));
    if (typeof data[0].data != "undefined") {
      this.defaultData = data;
      //let opcuaServers = data[0].data;
      

    }
  }
}
public defaultData;
 public ROW_CLASS = (context: RowClassArgs) => {
    
    return{};
  };




async WHEN_VALIDATE_ITEM_ANIMATION_ID(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['ANIMATION_ID'] != "undefined" ) 
      this.formGroup.controls['ANIMATION_ID'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['ANIMATION_ID'] != "undefined" ) 
     this.formGroup.get('ANIMATION_ID').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_ANIMATION_ID(event){

}

async WHEN_VALIDATE_ITEM_SHAPE_ID(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['SHAPE_ID'] != "undefined" ) 
      this.formGroup.controls['SHAPE_ID'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['SHAPE_ID'] != "undefined" ) 
     this.formGroup.get('SHAPE_ID').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_SHAPE_ID(event){

}

async WHEN_VALIDATE_ITEM_ENABLED(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['ENABLED'] != "undefined" ) 
      this.formGroup.controls['ENABLED'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['ENABLED'] != "undefined" ) 
     this.formGroup.get('ENABLED').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_ENABLED(event){

}

async WHEN_VALIDATE_ITEM_ANIMATION_TYPE(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['ANIMATION_TYPE'] != "undefined" ) 
      this.formGroup.controls['ANIMATION_TYPE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['ANIMATION_TYPE'] != "undefined" ) 
     this.formGroup.get('ANIMATION_TYPE').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_ANIMATION_TYPE(event){

}
 
 async onBlur_ANIMATION_ID() { 
  await this.WHEN_VALIDATE_ITEM_ANIMATION_ID(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_SHAPE_ID() { 
  await this.WHEN_VALIDATE_ITEM_SHAPE_ID(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_ENABLED() { 
  await this.WHEN_VALIDATE_ITEM_ENABLED(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_ANIMATION_TYPE() { 
  await this.WHEN_VALIDATE_ITEM_ANIMATION_TYPE(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 }
public SHAPE_ID = null;
public shapeType = null;
// For Adding new CODE
  public  grid_som_tabs_codes={};
  public SOM_TABS_CODESConfig!: componentConfigDef;
  public filterCode!: string;
  public showCodeDetails:boolean=false;

// For Attachments and images
public myFiles = [[]];
public filesDeleted = [[]];
public img_gallery = [[]];
public DSP_UPLOADConfig!: componentConfigDef;
public DSP_WEBCAMConfig!: componentConfigDef;
public att_arr = [];
public img_arr = [];
public AttDwnUrl = "";
public svg_arr = [];
public uploadimage = false;


// 1. In Component
public onExcelExport(e: any): void {
  const rows = e.workbook.sheets[0].rows;
  console.log("Excel Export Rows:", rows);
  // Skip headers, iterate through data rows
  rows.forEach((row, rowIndex) => {
    if (row.type === 'data') {
      // Assuming Column 1 (index 0) has raw value '1' and you need 'Active'
      const rawValue = row.cells[0].value;
      //lkpArrGetEMPLOYEE_ID()
      //const mappedText = this.lookupData.find(x => x.id === rawValue)?.text;
      
      // Update cell value
      //  row.cells[0].value = mappedText;
    }
  });
}
////////////
/**
 * Determines whether an animation's changed data differs from its shape defaults.
 *
 * Corrected mapping:
 *   REC_NUM : ANIMATION_TYPE          : table(s)
 *   1       : Visibility              : SCD_ANIMATION_EXPRESSION
 *   2       : Fill                    : SCD_ANIMATION_EXPRESSION, SCD_ANIMATION_RANGE
 *   3       : Rotation                : SCD_ANIMATION_EXPRESSION, SCD_ANIMATION_RANGE
 *   4       : Width                   : SCD_ANIMATION_EXPRESSION, SCD_ANIMATION_RANGE
 *   5       : Height                  : SCD_ANIMATION_EXPRESSION, SCD_ANIMATION_RANGE
 *   6       : TOUCH                   : SCD_ANIMATION_TOUCH
 *   7       : Color                   : SCD_ANIMATION_EXPRESSION, SCD_ANIMATION_COLOR_SLOT
 *   8       : Hyperlink               : SCD_ANIMATION_EXPRESSION
 *   9       : Horizontal Position     : SCD_ANIMATION_EXPRESSION, SCD_ANIMATION_RANGE
 *   10      : Vertical Position       : SCD_ANIMATION_EXPRESSION, SCD_ANIMATION_RANGE
 *   11      : Horizontal Slider       : SCD_ANIMATION_EXPRESSION, SCD_ANIMATION_RANGE
 *   12      : Vertical Slider         : SCD_ANIMATION_EXPRESSION, SCD_ANIMATION_RANGE
 *
 * Comparison semantics (confirmed):
 *   changed = true iff a field's value differs from its default value.
 *   If a field has no default value (blank/missing in SCD_SHAPE_DEFAULTS),
 *   then any non-blank value counts as a change. Defaults define the
 *   comparison surface (SCD_SHAPE_DEFAULTS).
 *
 * Rules:
 *  - Defaults come from GET_SCD_SHAPE_DEFAULTS_QUERY (long format:
 *    { REC_NUM, FIELD_NAME, FIELD_VALUE, ANIMATION_TYPE, ... }).
 *  - "Defaults define which fields count" (SCD_SHAPE_DEFAULTS).
 *  - The changed row is one record (or an array of records, for tables that
 *    have multiple rows per animation, e.g. SCD_ANIMATION_COLOR_SLOT with 3)
 *    from SCD_ANIMATION_EXPRESSION / SCD_ANIMATION_RANGE /
 *    SCD_ANIMATION_COLOR_SLOT / SCD_ANIMATION_TOUCH.
 *  - Some animation types use several tables; the caller may pass one
 *    { table, row } or an array of them. "changed" = OR over tables.
 *  - SCD_ANIMATION_EXPRESSION: EXPRESSION must not be blank;
 *    if blank, changed = true regardless of flatEqual.
 *  - SCD_ANIMATION_TOUCH: there is no EXPRESSION field, so presence is
 *    evaluated on PRESS_ACTION / REPEAT_ACTION / RELEASE_ACTION, under the
 *    same "differs from default / non-blank if no default" rule.
 *  - Otherwise: compare the row against defaults using this.starlib1.flatEqual,
 *    restricted to the fields the defaults actually cover.
 *
 * Notes:
 *  - REC_NUM is DERIVED from the default data (the FIELD_NAME="ANIMATION_TYPE"
 *    row carries the authoritative type for that REC_NUM). The corrected
 *    hard-coded map is kept ONLY as a fallback for default rows that lack the
 *    ANIMATION_TYPE field. Case is normalized (spec uses "TOUCH", defaults
 *    carry "Touch") so lookups are case-insensitive.
 *  - The changed row is PROJECTED to the keys the defaults cover before
 *    calling flatEqual; otherwise flatEqual's key-count check makes every
 *    comparison false (row has ~11 columns, defaults cover ~2).
 */
public hasAnimationChanged(
    table: string,
    changedRow: any,
    defaultData: any
): boolean;

/**
 * Overload: caller passes several { table, row } pairs (e.g. Color uses
 * SCD_ANIMATION_EXPRESSION + SCD_ANIMATION_COLOR_SLOT; Fill/Rotation/Width/
 * Height/positions/sliders use EXPRESSION + RANGE). Returns true if ANY
 * table reports a change.
 */
public hasAnimationChanged(
    inputs: Array<{ table: string; row: any }>,
    defaultData: any
): boolean;

public hasAnimationChanged(
    arg1: string | Array<{ table: string; row: any }>,
    arg2: any,
    arg3?: any
): boolean {
    // ---- normalize overloads ----
    const pairs: Array<{ table: string; row: any }> =
        typeof arg1 === "string"
            ? [{ table: arg1, row: arg2 }]
            : arg1;
    const defaultData: any = typeof arg1 === "string" ? arg3 : arg2;

    if (!pairs || pairs.length === 0) return false;

    // ---- unwrap the OData envelope: [{ query, rowCount, data: [...] }] ----
    const defaults: any[] = this._unwrapDefaults(defaultData);

    // ---- derive { ANIMATION_TYPE(upper) -> REC_NUM } from the defaults ----
    const typeToRecNum = this._buildTypeToRecNum(defaults);

    // ---- evaluate each table/row pair; changed if any says so ----
    return pairs.some(({ table, row }) => {
        // Flatten: allow row to be a single object OR an array of objects.
        const rows: any[] = Array.isArray(row) ? row : [row];
        if (rows.length === 0) return false;

        // ---- table-level short-circuit: EXPRESSION must not be blank ----
        // Checked per-row: if ANY row for SCD_ANIMATION_EXPRESSION has a
        // blank EXPRESSION, that table reports changed = true.
        if (this._isExpressionTable(table)) {
          for (const r of rows) {
              if (r == null) continue;
              if (this._isBlank(r.EXPRESSION)) {
                  return false;          // ← was `return true`
              }
          }
          // All rows have non-blank EXPRESSION → fall through to comparison.
      }

        // ---- evaluate each row independently; OR the results ----
        for (const r of rows) {
            if (r == null) continue;
            if (this._rowHasChange(table, r, defaults, typeToRecNum)) {
                return true;
            }
        }
        return false;
    });
}

// ---------------------------------------------------------------------------
// Per-row evaluation
// ---------------------------------------------------------------------------

/**
 * Applies the "differs from default / non-blank if no default" rule to one row.
 * Returns true if the row represents a change vs. its defaults.
 */
private _rowHasChange(
    table: string,
    row: any,
    defaults: any[],
    typeToRecNum: Record<string, number>
): boolean {
    const animationType = this._normalizeType(row.ANIMATION_TYPE);

    // ---- SCD_ANIMATION_TOUCH: action-field presence rule ----
    if (this._isTouchTable(table)) {
        const recNum = animationType ? typeToRecNum[animationType] : undefined;
        const defaultWide = recNum !== undefined
            ? this._pivotDefaults(defaults, recNum)
            : undefined;
        return this._touchHasActionChange(row, defaultWide);
    }

    // ---- generic path ----
    if (!animationType) {
        // No type -> cannot map to a REC_NUM -> force caller attention.
        return true;
    }
    const recNum = typeToRecNum[animationType];
    if (recNum === undefined) {
        // Type not present in defaults -> no baseline to compare -> changed.
        return true;
    }
    const defaultWide = this._pivotDefaults(defaults, recNum);
    if (!defaultWide) return true;                            // no defaults => changed

    // Project the changed row to the keys defaults cover, then compare.
    // Missing keys become "" -> flatEqual.norm() maps null/undefined/"" to "".
    // This realizes the confirmed rule:
    //   - default blank + row blank      -> equal   -> not changed
    //   - default blank + row non-blank  -> differs -> changed
    //   - default = V    + row = V       -> equal   -> not changed
    //   - default = V    + row != V      -> differs -> changed
    const projectedRow = this._projectToKeys(row, Object.keys(defaultWide));
    const equal = this.starlib1.flatEqual(projectedRow, defaultWide);
    return !equal;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Accepts the OData envelope or a plain array; always returns a row array. */
private _unwrapDefaults(defaultData: any): any[] {
    if (Array.isArray(defaultData)) {
        if (defaultData.length > 0 &&
            Array.isArray((defaultData[0] as any)?.data)) {
            return (defaultData[0] as any).data;
        }
        return defaultData;
    }
    if (defaultData && Array.isArray(defaultData.data)) return defaultData.data;
    return [];
}

/**
 * Builds { ANIMATION_TYPE(UPPER) -> REC_NUM }.
 * Primary source: the defaults' own ANIMATION_TYPE rows.
 * Fallback: the corrected spec map (only if defaults lack ANIMATION_TYPE rows).
 */
private _buildTypeToRecNum(defaults: any[]): Record<string, number> {
    const map: Record<string, number> = {};

    for (const r of defaults) {
        if (r?.FIELD_NAME === "ANIMATION_TYPE" &&
            typeof r.FIELD_VALUE === "string" &&
            r.FIELD_VALUE.trim() !== "") {
            map[this._normalizeType(r.FIELD_VALUE)!] = Number(r.REC_NUM);
        }
    }

    if (Object.keys(map).length === 0) {
        const spec: Record<string, number> = {
            "VISIBILITY": 1,
            "FILL": 2,
            "ROTATION": 3,
            "WIDTH": 4,
            "HEIGHT": 5,
            "TOUCH": 6,
            "COLOR": 7,
            "HYPERLINK": 8,
            "HORIZONTAL POSITION": 9,
            "VERTICAL POSITION": 10,
            "HORIZONTAL SLIDER": 11,
            "VERTICAL SLIDER": 12,
        };
        for (const k of Object.keys(spec)) map[k] = spec[k];
    }

    return map;
}

/** Pivots long-format default rows for one REC_NUM into { FIELD_NAME: FIELD_VALUE }. */
private _pivotDefaults(defaults: any[], recNum: number): Record<string, any> | undefined {
    const rows = defaults.filter(r => Number(r?.REC_NUM) === recNum);
    if (rows.length === 0) return undefined;
    const wide: Record<string, any> = {};
    for (const r of rows) {
        if (typeof r?.FIELD_NAME === "string") {
            wide[r.FIELD_NAME] = r.FIELD_VALUE;
        }
    }
    return Object.keys(wide).length > 0 ? wide : undefined;
}

/**
 * Returns a new object containing only the keys present in `keys`.
 * Missing keys become "" so flatEqual.norm() (which maps null/undefined to "")
 * compares them consistently with the confirmed "no default = blank" rule.
 */
private _projectToKeys(row: any, keys: string[]): Record<string, any> {
    const out: Record<string, any> = {};
    for (const k of keys) {
        out[k] = (row != null && Object.prototype.hasOwnProperty.call(row, k))
            ? row[k]
            : "";
    }
    return out;
}

/**
 * TOUCH rule (same semantics as the generic rule, restricted to the three
 * action fields because there is no EXPRESSION column on SCD_ANIMATION_TOUCH):
 *   changed = true iff PRESS_ACTION / REPEAT_ACTION / RELEASE_ACTION
 *   differs from its default, where "no default" means blank, and a
 *   non-blank value against a blank default counts as a change.
 */
private _touchHasActionChange(
    row: any,
    defaultWide: Record<string, any> | undefined
): boolean {
    const fields = ["PRESS_ACTION", "REPEAT_ACTION", "RELEASE_ACTION"];

    for (const f of fields) {
        const rowVal = this._readField(row, f);
        const defVal = defaultWide ? this._readField(defaultWide, f) : undefined;

        // Normalize through the same logic flatEqual.norm() uses, so the
        // rule is identical to the generic path:
        //   null/undefined -> ""; strings trimmed; numbers/booleans stringified.
        const rowNorm = this._normForCompare(rowVal);
        const defNorm = this._normForCompare(defVal);

        // "differs from default" + "no default = blank" fallback:
        if (rowNorm !== defNorm) {
            // row blank, default blank  -> equal    (no change)
            // row blank, default = V    -> differs  (cleared)         -> change
            // row = V,   default blank  -> differs  (set, no default) -> change
            // row = V,   default = V    -> equal    (no change)
            // row = V,   default = W    -> differs  (modified)        -> change
            if (rowNorm === "" && defNorm === "") {
                // both blank -> no change
                continue;
            }
            return true;
        }
    }
    return false;
}

/** Reads a field case-insensitively (some tables may use lower-case keys). */
private _readField(obj: any, fieldName: string): any {
    if (obj == null) return undefined;
    if (Object.prototype.hasOwnProperty.call(obj, fieldName)) {
        return obj[fieldName];
    }
    const target = fieldName.toUpperCase();
    for (const k of Object.keys(obj)) {
        if (k.toUpperCase() === target) return obj[k];
    }
    return undefined;
}

/** Mirrors flatEqual.norm() for a single value — used by the TOUCH rule. */
private _normForCompare(v: any): string {
    if (v === null || v === undefined) return "";
    if (typeof v === "number") {
        if (Number.isNaN(v)) return "NaN";
        return String(v);
    }
    if (typeof v === "boolean") return String(v);
    if (typeof v === "string") return v.trim();
    try { return JSON.stringify(v); } catch { return String(v); }
}

private _isExpressionTable(table: string): boolean {
    return typeof table === "string" &&
        table.toUpperCase() === "SCD_ANIMATION_EXPRESSION";
}

private _isTouchTable(table: string): boolean {
    return typeof table === "string" &&
        table.toUpperCase() === "SCD_ANIMATION_TOUCH";
}

private _isBlank(v: any): boolean {
    return v === null || v === undefined ||
        (typeof v === "string" && v.trim() === "");
}

/** Normalizes an ANIMATION_TYPE to a trimmed-uppercase key (handles Touch/TOUCH). */
private _normalizeType(v: any): string | undefined {
    if (typeof v !== "string") return undefined;
    const t = v.trim().toUpperCase();
    return t === "" ? undefined : t;
}
////////////
}


