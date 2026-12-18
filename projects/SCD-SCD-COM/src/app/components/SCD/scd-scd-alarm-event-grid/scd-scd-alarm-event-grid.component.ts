import { Component, Input, Output, OnInit, OnDestroy, ViewChild, Renderer2,EventEmitter,ViewEncapsulation } from '@angular/core';
import { FormGroup, FormControl, Validators ,FormBuilder} from '@angular/forms';
import { AddEvent, GridComponent } from '@progress/kendo-angular-grid';
import { groupBy, GroupDescriptor  } from '@progress/kendo-data-query';

import { process, State } from '@progress/kendo-data-query';
import { DataStateChangeEvent, GridDataResult ,RowClassArgs} from '@progress/kendo-angular-grid';

import { starServices } from 'starlib';
import { StarNotifyService } from '../../../services/starnotification.service';

import { BreakpointObserver, Breakpoints, BreakpointState } from '@angular/cdk/layout';

import { IntlService } from "@progress/kendo-angular-intl";
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

import {   scdalarmEventScdScdAlarmEventGrid , componentConfigDef } from '@modeldir/model';

// must invalidate table KEY by adding Validators.required otherwise add new as detail in master/detail screen won't work
 const createFormGroup = (dataItem:any) => new FormGroup({
'ALARM_ID' : new FormControl(dataItem.ALARM_ID  , ) ,
'ALARM_PRIORITY' : new FormControl(dataItem.ALARM_PRIORITY  , ) ,
'SEVERITY' : new FormControl(dataItem.SEVERITY  , ) ,
'ALARM_STATE' : new FormControl(dataItem.ALARM_STATE  , ) ,
'EVENT_TIME' : new FormControl(dataItem.EVENT_TIME  , ) ,
'IN_ALARM_TIME' : new FormControl(dataItem.IN_ALARM_TIME  , ) ,
'ACKNOWLDGE_TIME' : new FormControl(dataItem.ACKNOWLDGE_TIME  , ) ,
'OUT_OF_ALARM_TIME' : new FormControl(dataItem.OUT_OF_ALARM_TIME  , ) ,
'ALARM_AREA' : new FormControl(dataItem.ALARM_AREA  , ) ,
'SERVER_NAME' : new FormControl(dataItem.SERVER_NAME  , ) ,
'ALARM_GROUP' : new FormControl(dataItem.ALARM_GROUP  , ) ,
'ALARM_NAME' : new FormControl(dataItem.ALARM_NAME  , ) ,
'ALARM_SHORT_NAME' : new FormControl(dataItem.ALARM_SHORT_NAME  , ) ,
'CONDITION_NAME' : new FormControl(dataItem.CONDITION_NAME  , ) ,
'ALARM_MESSAGE' : new FormControl(dataItem.ALARM_MESSAGE  , ) ,
'CUURNET_VALUE' : new FormControl(dataItem.CUURNET_VALUE  , ) ,
'LAST_VALUE_EXCEEDED' : new FormControl(dataItem.LAST_VALUE_EXCEEDED  , ) ,
'TAG_1_VALUE' : new FormControl(dataItem.TAG_1_VALUE  , ) ,
'TAG_2_VALUE' : new FormControl(dataItem.TAG_2_VALUE  , ) ,
'TAG_3_VALUE' : new FormControl(dataItem.TAG_3_VALUE  , ) ,
'TAG_4_VALUE' : new FormControl(dataItem.TAG_4_VALUE  , ) ,
'ALARM_COUNT' : new FormControl(dataItem.ALARM_COUNT  , ) ,
'ALARM_CLASS' : new FormControl(dataItem.ALARM_CLASS  , ) ,
'EVENT_CATEGORY' : new FormControl(dataItem.EVENT_CATEGORY  , ) 
});



const matches = (el:any, selector:any) => (el.matches || el.msMatchesSelector).call(el, selector);
declare function getParamConfig():any;
declare function setParamConfig(var1:any):any;
@Component({
  selector: 'app-scd-scd-alarm-event-grid',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './scd-scd-alarm-event-grid.component.html',
  standalone: false,
  styleUrls: ['./scd-scd-alarm-event-grid.component.scss'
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

export class ScdAlarmEventScdScdAlarmEventGridGridComponent implements OnInit,OnDestroy {
  @ViewChild(GridComponent) 
 
 public grid!: GridComponent;
 
 //@Input()    
 public showToolBar = false;
  public removedRec=[];
  public groups: GroupDescriptor[] = [];
  public view!: any[];
  public formGroup!: FormGroup; 
  private editedRowIndex!: number;
  private docClickSubscription: any;
  public isNew!: boolean;
  public isSearch!: boolean;
  public isChild: boolean = false;
  public isChildMaster: boolean = false;
  public isMaster: boolean = false;
  
  	public  isALARM_IDEnable : boolean = true; 

  
  public  isFilterable : boolean = false;
  public  isColumnMenu : boolean = false;
  public  gridHeight = "";

  public masterKeyArr = [];
  public masterKeyNameArr = [];
  private masterKey ="";
  private masterKeyName ="ALARM_ID";
  private insertCMD = "INSERT_SCD_ALARM_EVENT";
  private updateCMD = "UPDATE_SCD_ALARM_EVENT";
  private deleteCMD =   "DELETE_SCD_ALARM_EVENT";
  private getCMD = "GET_SCD_ALARM_EVENT_QUERY";

  public  executeQueryresult:any;
  public title =  this.starServices.getNLS([],"SCD_SCD_ALARM_EVENT_GRID.scdalarmEventScdScdAlarmEventGrid.component_title","SCD ALARM EVENT GRID");
  public PDFfileName = this.title + ".PDF";
  public ExcelfileName = this.title + ".xlsx";
  public componentConfig: componentConfigDef;
  public componentConfig_output: componentConfigDef;
  public compTitleMsg =  "SCD_SCD_ALARM_EVENT_GRID.scdalarmEventScdScdAlarmEventGrid";
  public editableMode = false;
  
  public WhereClause = "";
  public OrderByClause = "";

  public formattedWhere:any = null;
  public primarKeyReadOnlyArr = {isALARM_IDreadOnly : false};  
  public paramConfig;
  public createFormGroupGrid = createFormGroup;

  public FORM_TRIGGER_FAILURE:any;
  public NOTFOUND:any;
  public disableEmitSave = false;
  public disableEmitReadCompleted = false;
  public children = ["any"];
  public masterParams:any;
public isPhonePortrait = false;
public visibleALARM_ID = false;
public visibleALARM_PRIORITY = true;
public visibleSEVERITY = true;
public visibleALARM_STATE = true;
public visibleEVENT_TIME = true;
public visibleIN_ALARM_TIME = true;
public visibleACKNOWLDGE_TIME = true;
public visibleOUT_OF_ALARM_TIME = true;
public visibleALARM_AREA = true;
public visibleSERVER_NAME = true;
public visibleALARM_GROUP = true;
public visibleALARM_NAME = true;
public visibleALARM_SHORT_NAME = true;
public visibleCONDITION_NAME = true;
public visibleALARM_MESSAGE = true;
public visibleCUURNET_VALUE = true;
public visibleLAST_VALUE_EXCEEDED = true;
public visibleTAG_1_VALUE = true;
public visibleTAG_2_VALUE = true;
public visibleTAG_3_VALUE = true;
public visibleTAG_4_VALUE = true;
public visibleALARM_COUNT = true;
public visibleALARM_CLASS = true;
public visibleEVENT_CATEGORY = true;

public compSelector = 'app-scd-scd-alarm-event-grid';

  private Body:any =[];
  @Output() readCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() clearCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() saveCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() formValidationChangedOutput: EventEmitter<boolean> = new EventEmitter();
  @Output() setComponentConfig_Output: EventEmitter<any> = new EventEmitter();

    constructor(public router: Router,public intl: IntlService, public responsive: BreakpointObserver, private starNotify: StarNotifyService,   public starServices: starServices, private renderer: Renderer2) {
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
      this.componentConfig.showToolBar = false;
      this.componentConfig.enabled = true;
      this.title = this.componentConfig.title ? this.componentConfig.title :this.starServices.getNLS([],"SCD_SCD_ALARM_EVENT_GRID.scdalarmEventScdScdAlarmEventGrid.component_title","SCD ALARM EVENT GRID");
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
    if ( (grid.ALARM_ID != "") &&   (typeof grid.ALARM_ID != "undefined"))
    {
      this.masterKey = grid.ALARM_ID;
      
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

  
  private gridInitialValues:any = new scdalarmEventScdScdAlarmEventGrid();   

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

      let masterKeyArr = [this.formGroup.value['ALARM_ID']];
      let masterKeyNameArr = ['ALARM_ID'];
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

      let masterKeyArr = [GridData.data[0]['ALARM_ID']];
      let masterKeyNameArr = ['ALARM_ID'];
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

       let masterKeyArr = [data['ALARM_ID']];
      let masterKeyNameArr = ['ALARM_ID'];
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
         if (this.paramConfig.DEBUG_FLAG) console.log("ScdAlarmEventScdScdAlarmEventGridGrid ComponentConfig:", ComponentConfig);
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
              this.isChildMaster = true;
              //this.isChild = true; Causing problems to master if it has a master and a child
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
    
}
async WHEN_NEW_FORM_INSTANCE(){
   	if (!this.isChild){
this.executeQuery(this.grid);
	}


}
async KEY_COMMIT(){
   

}
  async ON_CLICK(formGroup:any, P_INDEX:any){
     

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
 
}
 public ROW_CLASS = (context: RowClassArgs) => {
    
    return{};
  };




async WHEN_VALIDATE_ITEM_ALARM_ID(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['ALARM_ID'] != "undefined" ) 
      this.formGroup.controls['ALARM_ID'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['ALARM_ID'] != "undefined" ) 
     this.formGroup.get('ALARM_ID').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_ID(event){

}

async WHEN_VALIDATE_ITEM_ALARM_PRIORITY(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['ALARM_PRIORITY'] != "undefined" ) 
      this.formGroup.controls['ALARM_PRIORITY'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['ALARM_PRIORITY'] != "undefined" ) 
     this.formGroup.get('ALARM_PRIORITY').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_PRIORITY(event){

}

async WHEN_VALIDATE_ITEM_SEVERITY(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['SEVERITY'] != "undefined" ) 
      this.formGroup.controls['SEVERITY'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['SEVERITY'] != "undefined" ) 
     this.formGroup.get('SEVERITY').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_SEVERITY(event){

}

async WHEN_VALIDATE_ITEM_ALARM_STATE(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['ALARM_STATE'] != "undefined" ) 
      this.formGroup.controls['ALARM_STATE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['ALARM_STATE'] != "undefined" ) 
     this.formGroup.get('ALARM_STATE').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_STATE(event){

}

async WHEN_VALIDATE_ITEM_EVENT_TIME(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['EVENT_TIME'] != "undefined" ) 
      this.formGroup.controls['EVENT_TIME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['EVENT_TIME'] != "undefined" ) 
     this.formGroup.get('EVENT_TIME').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_EVENT_TIME(event){

}

async WHEN_VALIDATE_ITEM_IN_ALARM_TIME(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['IN_ALARM_TIME'] != "undefined" ) 
      this.formGroup.controls['IN_ALARM_TIME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['IN_ALARM_TIME'] != "undefined" ) 
     this.formGroup.get('IN_ALARM_TIME').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_IN_ALARM_TIME(event){

}

async WHEN_VALIDATE_ITEM_ACKNOWLDGE_TIME(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['ACKNOWLDGE_TIME'] != "undefined" ) 
      this.formGroup.controls['ACKNOWLDGE_TIME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['ACKNOWLDGE_TIME'] != "undefined" ) 
     this.formGroup.get('ACKNOWLDGE_TIME').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_ACKNOWLDGE_TIME(event){

}

async WHEN_VALIDATE_ITEM_OUT_OF_ALARM_TIME(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['OUT_OF_ALARM_TIME'] != "undefined" ) 
      this.formGroup.controls['OUT_OF_ALARM_TIME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['OUT_OF_ALARM_TIME'] != "undefined" ) 
     this.formGroup.get('OUT_OF_ALARM_TIME').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_OUT_OF_ALARM_TIME(event){

}

async WHEN_VALIDATE_ITEM_ALARM_AREA(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['ALARM_AREA'] != "undefined" ) 
      this.formGroup.controls['ALARM_AREA'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['ALARM_AREA'] != "undefined" ) 
     this.formGroup.get('ALARM_AREA').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_AREA(event){

}

async WHEN_VALIDATE_ITEM_SERVER_NAME(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['SERVER_NAME'] != "undefined" ) 
      this.formGroup.controls['SERVER_NAME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['SERVER_NAME'] != "undefined" ) 
     this.formGroup.get('SERVER_NAME').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_SERVER_NAME(event){

}

async WHEN_VALIDATE_ITEM_ALARM_GROUP(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['ALARM_GROUP'] != "undefined" ) 
      this.formGroup.controls['ALARM_GROUP'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['ALARM_GROUP'] != "undefined" ) 
     this.formGroup.get('ALARM_GROUP').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_GROUP(event){

}

async WHEN_VALIDATE_ITEM_ALARM_NAME(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['ALARM_NAME'] != "undefined" ) 
      this.formGroup.controls['ALARM_NAME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['ALARM_NAME'] != "undefined" ) 
     this.formGroup.get('ALARM_NAME').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_NAME(event){

}

async WHEN_VALIDATE_ITEM_ALARM_SHORT_NAME(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['ALARM_SHORT_NAME'] != "undefined" ) 
      this.formGroup.controls['ALARM_SHORT_NAME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['ALARM_SHORT_NAME'] != "undefined" ) 
     this.formGroup.get('ALARM_SHORT_NAME').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_SHORT_NAME(event){

}

async WHEN_VALIDATE_ITEM_CONDITION_NAME(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['CONDITION_NAME'] != "undefined" ) 
      this.formGroup.controls['CONDITION_NAME'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['CONDITION_NAME'] != "undefined" ) 
     this.formGroup.get('CONDITION_NAME').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_CONDITION_NAME(event){

}

async WHEN_VALIDATE_ITEM_ALARM_MESSAGE(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['ALARM_MESSAGE'] != "undefined" ) 
      this.formGroup.controls['ALARM_MESSAGE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['ALARM_MESSAGE'] != "undefined" ) 
     this.formGroup.get('ALARM_MESSAGE').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_MESSAGE(event){

}

async WHEN_VALIDATE_ITEM_CUURNET_VALUE(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['CUURNET_VALUE'] != "undefined" ) 
      this.formGroup.controls['CUURNET_VALUE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['CUURNET_VALUE'] != "undefined" ) 
     this.formGroup.get('CUURNET_VALUE').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_CUURNET_VALUE(event){

}

async WHEN_VALIDATE_ITEM_LAST_VALUE_EXCEEDED(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['LAST_VALUE_EXCEEDED'] != "undefined" ) 
      this.formGroup.controls['LAST_VALUE_EXCEEDED'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['LAST_VALUE_EXCEEDED'] != "undefined" ) 
     this.formGroup.get('LAST_VALUE_EXCEEDED').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_LAST_VALUE_EXCEEDED(event){

}

async WHEN_VALIDATE_ITEM_TAG_1_VALUE(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['TAG_1_VALUE'] != "undefined" ) 
      this.formGroup.controls['TAG_1_VALUE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['TAG_1_VALUE'] != "undefined" ) 
     this.formGroup.get('TAG_1_VALUE').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_TAG_1_VALUE(event){

}

async WHEN_VALIDATE_ITEM_TAG_2_VALUE(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['TAG_2_VALUE'] != "undefined" ) 
      this.formGroup.controls['TAG_2_VALUE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['TAG_2_VALUE'] != "undefined" ) 
     this.formGroup.get('TAG_2_VALUE').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_TAG_2_VALUE(event){

}

async WHEN_VALIDATE_ITEM_TAG_3_VALUE(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['TAG_3_VALUE'] != "undefined" ) 
      this.formGroup.controls['TAG_3_VALUE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['TAG_3_VALUE'] != "undefined" ) 
     this.formGroup.get('TAG_3_VALUE').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_TAG_3_VALUE(event){

}

async WHEN_VALIDATE_ITEM_TAG_4_VALUE(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['TAG_4_VALUE'] != "undefined" ) 
      this.formGroup.controls['TAG_4_VALUE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['TAG_4_VALUE'] != "undefined" ) 
     this.formGroup.get('TAG_4_VALUE').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_TAG_4_VALUE(event){

}

async WHEN_VALIDATE_ITEM_ALARM_COUNT(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['ALARM_COUNT'] != "undefined" ) 
      this.formGroup.controls['ALARM_COUNT'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['ALARM_COUNT'] != "undefined" ) 
     this.formGroup.get('ALARM_COUNT').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_COUNT(event){

}

async WHEN_VALIDATE_ITEM_ALARM_CLASS(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['ALARM_CLASS'] != "undefined" ) 
      this.formGroup.controls['ALARM_CLASS'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['ALARM_CLASS'] != "undefined" ) 
     this.formGroup.get('ALARM_CLASS').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_ALARM_CLASS(event){

}

async WHEN_VALIDATE_ITEM_EVENT_CATEGORY(formGroup) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.formGroup.controls['EVENT_CATEGORY'] != "undefined" ) 
      this.formGroup.controls['EVENT_CATEGORY'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.formGroup.controls['EVENT_CATEGORY'] != "undefined" ) 
     this.formGroup.get('EVENT_CATEGORY').updateValueAndValidity();
 this.formGroup.updateValueAndValidity(); 
 }

 async ON_CLICK_EVENT_CATEGORY(event){

}
 
 async onBlur_ALARM_ID() { 
  await this.WHEN_VALIDATE_ITEM_ALARM_ID(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async valueChangeALARM_PRIORITY(value: any) { 
 await this.WHEN_VALIDATE_ITEM_ALARM_PRIORITY(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_SEVERITY() { 
  await this.WHEN_VALIDATE_ITEM_SEVERITY(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async valueChangeALARM_STATE(value: any) { 
 await this.WHEN_VALIDATE_ITEM_ALARM_STATE(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async valueChangeEVENT_TIME(value: any) { 
 await this.WHEN_VALIDATE_ITEM_EVENT_TIME(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async valueChangeIN_ALARM_TIME(value: any) { 
 await this.WHEN_VALIDATE_ITEM_IN_ALARM_TIME(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async valueChangeACKNOWLDGE_TIME(value: any) { 
 await this.WHEN_VALIDATE_ITEM_ACKNOWLDGE_TIME(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async valueChangeOUT_OF_ALARM_TIME(value: any) { 
 await this.WHEN_VALIDATE_ITEM_OUT_OF_ALARM_TIME(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_ALARM_AREA() { 
  await this.WHEN_VALIDATE_ITEM_ALARM_AREA(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_SERVER_NAME() { 
  await this.WHEN_VALIDATE_ITEM_SERVER_NAME(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_ALARM_GROUP() { 
  await this.WHEN_VALIDATE_ITEM_ALARM_GROUP(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_ALARM_NAME() { 
  await this.WHEN_VALIDATE_ITEM_ALARM_NAME(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_ALARM_SHORT_NAME() { 
  await this.WHEN_VALIDATE_ITEM_ALARM_SHORT_NAME(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_CONDITION_NAME() { 
  await this.WHEN_VALIDATE_ITEM_CONDITION_NAME(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_ALARM_MESSAGE() { 
  await this.WHEN_VALIDATE_ITEM_ALARM_MESSAGE(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_CUURNET_VALUE() { 
  await this.WHEN_VALIDATE_ITEM_CUURNET_VALUE(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_LAST_VALUE_EXCEEDED() { 
  await this.WHEN_VALIDATE_ITEM_LAST_VALUE_EXCEEDED(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_TAG_1_VALUE() { 
  await this.WHEN_VALIDATE_ITEM_TAG_1_VALUE(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_TAG_2_VALUE() { 
  await this.WHEN_VALIDATE_ITEM_TAG_2_VALUE(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_TAG_3_VALUE() { 
  await this.WHEN_VALIDATE_ITEM_TAG_3_VALUE(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_TAG_4_VALUE() { 
  await this.WHEN_VALIDATE_ITEM_TAG_4_VALUE(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_ALARM_COUNT() { 
  await this.WHEN_VALIDATE_ITEM_ALARM_COUNT(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_ALARM_CLASS() { 
  await this.WHEN_VALIDATE_ITEM_ALARM_CLASS(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 } 
 async onBlur_EVENT_CATEGORY() { 
  await this.WHEN_VALIDATE_ITEM_EVENT_CATEGORY(this.formGroup); if ( this.FORM_TRIGGER_FAILURE) return;  
 }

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
Ack_action(action){
  
}
}


