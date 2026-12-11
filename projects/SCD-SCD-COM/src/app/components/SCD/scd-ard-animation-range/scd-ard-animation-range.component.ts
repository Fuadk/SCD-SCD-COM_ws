import { Component, Input, Output, EventEmitter, HostListener,ViewChild } from '@angular/core';
import { TabStripComponent} from "@progress/kendo-angular-layout";
import { FormGroup, FormControl, Validators ,FormBuilder} from '@angular/forms';
import { starServices } from 'starlib';
import { Starlib1 } from '../../Starlib1';
import { StarNotifyService } from '../../../services/starnotification.service';

import { BreakpointObserver, Breakpoints, BreakpointState } from '@angular/cdk/layout';

import { Subscription } from 'rxjs';
import { IntlService } from "@progress/kendo-angular-intl";
import {  ViewEncapsulation } from "@angular/core";
import { Router } from '@angular/router';
import { TabAlignment } from '@progress/kendo-angular-layout';
import { scdanimationRangeScdArdAnimationRange , componentConfigDef} from '@modeldir/model';


 const createFormGroup = (dataItem:any) => new FormGroup({
'ANIMATION_RANGE_ID' : new FormControl(dataItem.ANIMATION_RANGE_ID  , ) ,
'ANIMATION_TYPE' : new FormControl(dataItem.ANIMATION_TYPE  ,   Validators.required ) ,
'SHAPE_ID' : new FormControl(dataItem.SHAPE_ID  ,   Validators.required ) ,
'EXPRESSION_RANGE' : new FormControl(dataItem.EXPRESSION_RANGE  , ) ,
'ROTATION_DEGREE_AT_MINIMUM' : new FormControl(dataItem.ROTATION_DEGREE_AT_MINIMUM  , ) ,
'ROTATION_DEGREE_AT_MAXIMUM' : new FormControl(dataItem.ROTATION_DEGREE_AT_MAXIMUM  , ) ,
'USE_CONSTANT_MIN' : new FormControl(dataItem.USE_CONSTANT_MIN  , ) ,
'USE_CONSTANT_MAX' : new FormControl(dataItem.USE_CONSTANT_MAX  , ) ,
'READ_FROM_TAG_MIN' : new FormControl(dataItem.READ_FROM_TAG_MIN  , ) ,
'READ_FROM_TAG_MAX' : new FormControl(dataItem.READ_FROM_TAG_MAX  , ) ,
'CENTER_OF_ROTATION' : new FormControl(dataItem.CENTER_OF_ROTATION  , ) ,
'CENTER_OF_ROTATION_VALUE' : new FormControl(dataItem.CENTER_OF_ROTATION_VALUE  , ) ,
'ANCHOR_WIDTH' : new FormControl(dataItem.ANCHOR_WIDTH  , ) ,
'ANCHOR_HEIGHT' : new FormControl(dataItem.ANCHOR_HEIGHT  , ) ,
'FILL_DIRECTION' : new FormControl(dataItem.FILL_DIRECTION  , ) ,
'INSIDE_ONLY' : new FormControl(dataItem.INSIDE_ONLY  , ) 
});

declare function getParamConfig():any;
@Component({
  selector: 'app-scd-ard-animation-range',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './scd-ard-animation-range.component.html',
  styleUrls: ['./scd-ard-animation-range.component.scss'],
  standalone: false
})


export class ScdAnimationRangeScdArdAnimationRangeFormComponent {
  @ViewChild("tabstrip") public tabstrip: TabStripComponent;
  public title =  this.starServices.getNLS([],"SCD_ARD_ANIMATION_RANGE.scdanimationRangeScdArdAnimationRange.component_title","Animation Range");
  public compTitleMsg =  "SCD_ARD_ANIMATION_RANGE.scdanimationRangeScdArdAnimationRange";
  public routineName = "ScdAnimationRangeScdArdAnimationRangeForm";
  private insertCMD = "INSERT_SCD_ANIMATION_RANGE";
  private updateCMD = "UPDATE_SCD_ANIMATION_RANGE";
  private deleteCMD =   "DELETE_SCD_ANIMATION_RANGE";
  private getCMD = "GET_SCD_ANIMATION_RANGE_QUERY";

  public value: Date = new Date(2019, 5, 1, 22);
  public format: string = 'MM/dd/yyyy HH:mm';
  public active = false;

  public  form!: FormGroup; 
  public PDFfileName = this.title + ".PDF";
  public componentConfig: componentConfigDef;
  public componentConfig_output: componentConfigDef;
  public editableMode = false;
  private CurrentRec = 0;
  public  executeQueryresult:any;
  public isSearch!: boolean;
  public isChild: boolean = false;
  public isMaster: boolean = false;
  public isSearchScreen:boolean = false;
  public  isANIMATION_TYPEEnable : boolean = true;

  public FORM_TRIGGER_FAILURE:any;
  public NOTFOUND:any;
  public disableEmitSave = false;
  public disableEmitReadCompleted = false;
  public children = ["any"];

  public action = "";
  private Body:any =[];
  public isNew!: boolean;
  public primarKeyReadOnlyArr = {isANIMATION_RANGE_IDreadOnly : false , isANIMATION_TYPEreadOnly : false , isSHAPE_IDreadOnly : false};  
  public paramConfig;
  private masterKeyArr = [];
  private masterKeyNameArr = [];
  public  masterKey="";
  public masterKeyName ="ANIMATION_TYPE";
  public WhereClause = "";
  public OrderByClause = "";
  
  public formattedWhere:any = null;  
  public  submitted =  false;
  public masterParams:any;
  public alignment: TabAlignment = 'start';
  public isPhonePortrait = false;
  public compSelector = 'app-scd-ard-animation-range';
  public PK_AUTO = 'ANIMATION_RANGE_ID';
  public customerFacing = false;
  public FormStepsArr = [] ;
public labelANIMATION_RANGE_IDTop=true;
public labelANIMATION_RANGE_IDVisible=true;
public labelANIMATION_TYPETop=true;
public labelANIMATION_TYPEVisible=true;
public labelSHAPE_IDTop=true;
public labelSHAPE_IDVisible=true;
public labelEXPRESSION_RANGETop=true;
public labelEXPRESSION_RANGEVisible=true;
public labelROTATION_DEGREE_AT_MINIMUMTop=true;
public labelROTATION_DEGREE_AT_MINIMUMVisible=true;
public labelROTATION_DEGREE_AT_MAXIMUMTop=true;
public labelROTATION_DEGREE_AT_MAXIMUMVisible=true;
public labelUSE_CONSTANT_MINTop=true;
public labelUSE_CONSTANT_MINVisible=true;
public labelUSE_CONSTANT_MAXTop=true;
public labelUSE_CONSTANT_MAXVisible=true;
public labelREAD_FROM_TAG_MINTop=true;
public labelREAD_FROM_TAG_MINVisible=true;
public labelREAD_FROM_TAG_MAXTop=true;
public labelREAD_FROM_TAG_MAXVisible=true;
public labelCENTER_OF_ROTATIONTop=true;
public labelCENTER_OF_ROTATIONVisible=true;
public labelCENTER_OF_ROTATION_VALUETop=true;
public labelCENTER_OF_ROTATION_VALUEVisible=true;
public labelANCHOR_WIDTHTop=true;
public labelANCHOR_WIDTHVisible=true;
public labelANCHOR_HEIGHTTop=true;
public labelANCHOR_HEIGHTVisible=true;
public labelFILL_DIRECTIONTop=true;
public labelFILL_DIRECTIONVisible=true;
public labelINSIDE_ONLYTop=true;
public labelINSIDE_ONLYVisible=true;

public visibleANIMATION_RANGE_ID = true;
public visibleANIMATION_TYPE = true;
public visibleSHAPE_ID = true;
public visibleEXPRESSION_RANGE = true;
public visibleROTATION_DEGREE_AT_MINIMUM = true;
public visibleROTATION_DEGREE_AT_MAXIMUM = true;
public visibleUSE_CONSTANT_MIN = true;
public visibleUSE_CONSTANT_MAX = true;
public visibleREAD_FROM_TAG_MIN = true;
public visibleREAD_FROM_TAG_MAX = true;
public visibleCENTER_OF_ROTATION = true;
public visibleCENTER_OF_ROTATION_VALUE = true;
public visibleANCHOR_WIDTH = true;
public visibleANCHOR_HEIGHT = true;
public visibleFILL_DIRECTION = true;
public visibleINSIDE_ONLY = true;

public disableANIMATION_RANGE_ID = false;
public disableANIMATION_TYPE = false;
public disableSHAPE_ID = false;
public disableEXPRESSION_RANGE = false;
public disableROTATION_DEGREE_AT_MINIMUM = false;
public disableROTATION_DEGREE_AT_MAXIMUM = false;
public disableUSE_CONSTANT_MIN = false;
public disableUSE_CONSTANT_MAX = false;
public disableREAD_FROM_TAG_MIN = false;
public disableREAD_FROM_TAG_MAX = false;
public disableCENTER_OF_ROTATION = false;
public disableCENTER_OF_ROTATION_VALUE = false;
public disableANCHOR_WIDTH = false;
public disableANCHOR_HEIGHT = false;
public disableFILL_DIRECTION = false;
public disableINSIDE_ONLY = false;


  
  //@Input()  
  public showToolBar = true;
  @Output() readCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() clearCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() saveCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() formValidationChangedOutput: EventEmitter<boolean> = new EventEmitter();
  @Output() setComponentConfig_Output: EventEmitter<any> = new EventEmitter();
  @Output() valueChange = new EventEmitter<string>();

   constructor(public starlib1: Starlib1,public router: Router,public intl: IntlService, 
    public responsive: BreakpointObserver, 
   private starNotify: StarNotifyService,  
    public starServices: starServices
   ) {
      this.router = router;
      this.componentConfig = new componentConfigDef(); 
      this.componentConfig_output = new componentConfigDef(); 
      this.paramConfig = getParamConfig();
      this.userLang =  this.paramConfig.userLang.toUpperCase() ;
      this.componentConfig.queryable  = true;
      this.componentConfig.navigable = true;
      this.componentConfig.insertable = true;
      this.componentConfig.removeable = true;
      this.componentConfig.updateable = true;       
      this.componentConfig.showToolBar = true;
    //  this.componentConfig.enabled = true;

  }
  private componentConfigChangeEvent!: Subscription;
  public ngAfterViewInit() {
    this.starServices.setRTL();
    this.disableFields();
    this.WHEN_NEW_FORM_INSTANCE();
    
  }
  public Comp_Config!: componentConfigDef;
   async ngOnInit() {
     this.Comp_Config = new componentConfigDef();
      this.Comp_Config.isChild = true;

        this.responsive
      .observe([Breakpoints.HandsetPortrait])
      .subscribe((state: BreakpointState) => {
        
        this.isPhonePortrait = false;
        if (state.matches) {
           this.isPhonePortrait = true;
        }
        
      });


    this.form = createFormGroup(
        this.formInitialValues
    );
    //this.executeQuery (this.form);
    
    //let Choice_cd = this.starlib1.get_application_property(this, 'Current_Form');
    //let P_Form_Ver = '1.0';
    // await this.starlib1.invoke_form(this.routineName);
    // await this.starlib1.global_program(Choice_cd, P_Form_Ver);

    

    this.onChanges();
    this.setlookupArrDef();
    this.form.reset(this.formInitialValues);
    //this.onNew(this.form); //Causes children to lose events. If needed add it in WHEN_NEW_FORM_INSTANCE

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

  this.form.markAllAsTouched()
    setTimeout(() => {
      this.formValidationChangedOutput.emit(this.form.valid)
    }, 100)
  // Watch form changes to update isDirty in componentConfig
  this.form.valueChanges.subscribe(() => {
    this.ON_CHANGE();
    
    if (this.componentConfig_output) {
      const wasDirty = this.componentConfig_output.isDirty;
      this.componentConfig_output = new componentConfigDef();
      this.componentConfig_output.isDirty = this.form.dirty;
      
      // Only emit if state changed
      if (wasDirty !== this.componentConfig_output.isDirty) {
        console.log('onCloseWindowDebug:Form dirty state changed:', this.form.dirty, this.componentConfig_output.isDirty);
        this.emitcomponentConfig_output();
      }
    }
  });

  }
  private emitcomponentConfig_output(): void {
  if (this.componentConfig_output) {
    this.componentConfig_output.eventFrom = this.compSelector;
    
    console.log('onCloseWindowDebug:Emitting componentConfig_output:', this.componentConfig_output);
    this.setComponentConfig_Output.emit(this.componentConfig_output);
  }
}
  public ngOnDestroy(): void {
    // Unsubscribe the event once not needed.
    if (typeof this.componentConfigChangeEvent !== "undefined") this.componentConfigChangeEvent.unsubscribe();
 }

  callStarNotify(componentConfig:any) {
    componentConfig.eventFrom = this.compSelector;
    this.starNotify.sendEvent<componentConfigDef>('componentConfigDef', componentConfig);
  }

  private formInitialValues:any =   new scdanimationRangeScdArdAnimationRange();   
    @Input() public set detail_Input(form: any) {
       if (typeof form != "undefined"){
        this.isSearch = true;
        this.executeQuery(form);
        this.isChild = true;
      }
      /*
    if (this.paramConfig.DEBUG_FLAG) console.log('detail_Input ScdAnimationRangeScdArdAnimationRangeForm form.ANIMATION_TYPE :' + form.ANIMATION_TYPE);
    if ( (form.ANIMATION_TYPE != "") &&   (typeof form.ANIMATION_TYPE != "undefined"))
    {
      this.masterKey = form.ANIMATION_TYPE;
      
      this.isSearch = true;
      this.executeQuery(form);
      this.isChild = true;
      //this.showToolBar = false;
    }
    else
    {
      
      if (typeof this.form != "undefined")
      {
        //this.isChild = false;
         this.form.reset();
        this.masterKey = "";
        
      }
    }
    */
  }
  @Input() public set executeQueryInput( form: any) {
    if ( (typeof form != "undefined") &&   (typeof form.ANIMATION_TYPE != "undefined") &&   (form.ANIMATION_TYPE != ""))
    {
      
      this.isSearch = true;
      this.executeQuery(form);
      this.isChild = true;
      //this.showToolBar = false;
    }
    else
    {
      
      if (typeof this.form != "undefined")
      {
        //this.isChild = false;
        this.form.reset();
        this.masterKey = "";
      }
    }
  }

  get f():any { return this.form.controls; }
  public formRec;
   async callBackFunction(data:any) {
    if (this.paramConfig.DEBUG_FLAG) console.log("inside callBackFunction:data:", data);
     this.form.markAllAsTouched()
    setTimeout(() => {
      this.formValidationChangedOutput.emit(this.form.valid)
    }, 100)
    this.myFiles = [[]];
    this.filesDeleted = [[]];
    this.img_gallery = [[]];
    this.starServices.callGetSaveAttachemts("fetch", data,this);
    this.starServices.callGetSaveWebCam("fetch", data,this);
    if (typeof data !== "undefined") {
      this.formRec = data;

    setTimeout(() => {
       this.update_svgicons(data);
    });
      await this.POST_QUERY(data);
      await this.starServices.att_img_populateArrs(data,this);
      //this.form.markAsPristine();
      //this.form.markAsUntouched();
      //this.commonCallStarNotify(data);

      
    }
  }async  commonCallStarNotify(masterParams){
    await this.starServices.sleep(200);
    let componentConfig = new componentConfigDef();
      componentConfig.eventTo = this.children;
      componentConfig.masterParams = masterParams;
      this.callStarNotify(componentConfig);
   }

    async executeQuery( form: any ) {
      if (typeof form == "undefined")
        return;
     await this.PRE_QUERY(form);
     if (this.FORM_TRIGGER_FAILURE == true)
         return;
    if (this.isSearchScreen == true){
      console.log("isSearchScreen:form.value:",form )
      let Page = this.starServices.formatWhere(form);
      console.log("isSearchScreen:Page:",Page )
      this.readCompletedOutput.emit(Page);
      return;
    }
    if ( (this.WhereClause != "") && (this.isSearch != true) )
    {
      this.formattedWhere = this.WhereClause ;
      this.isSearch = true;
    }
    let formGroup = createFormGroup(this.formInitialValues);
    let newForm = {...form}
    this.starServices.removeNonValidColumns(newForm,formGroup.value);
    this.starServices.executeQuery_form(newForm, this); // Fuad: this should be form, and not this.form.getRawValue()
  }

  private addToBody(NewVal:any){
    this.Body.push(NewVal);
  }

  public onCancel(e:any): void {
    this.starServices.onCancel_form ( e , this);
  }
   async fetchLookupsCallBack() {
    //  this.FormStepsArr.forEach(item => {
    //  (item as any).visible = true;
    //});
    let nextTab = 1;
    if (typeof this.tabstrip != "undefined"){
       this.tabstrip.selectTab(nextTab);
    }
    this.starServices.callltransformForTreeView(this);
      if (this.paramConfig.DEBUG_FLAG) console.log("this.lookupArrDef:", this.lookupArrDef)
      
   }

  public onNew(e:any): void {
    if (this.paramConfig.DEBUG_FLAG) console.log("this.masterKeyNameArr:", this.masterKeyNameArr, "this.masterKeyNameArr.length",this.masterKeyNameArr.length)
    if (this.masterKeyNameArr.length != 0)
    {
      for (let i = 0; i< this.masterKeyNameArr.length; i++){
        if (this.paramConfig.DEBUG_FLAG) console.log(this.masterKeyNameArr[i] + ":" + this.masterKeyArr[i])
        this.formInitialValues[this.masterKeyNameArr[i]] = this.masterKeyArr[i];
      }
    }
    else
    {
      if (this.paramConfig.DEBUG_FLAG) console.log(this.masterKeyName + this.masterKey)
      this.formInitialValues[this.masterKeyName] = this.masterKey;
    }

    this.starServices.onNew_form ( e , this);
    this.setRequired();
    this.setInitialValues();
    this.WHEN_CREATE_RECORD();
    //this.KEY_CRREC();
    this.form.markAllAsTouched();
    this.formValidationChangedOutput.emit(this.form.valid);


  }
   public setInitialValues() {
    
  
    //this.form.patchValue({ 'GSM_OPERATOR': 'N' });
    this.form.markAsPristine();
    this.form.markAsUntouched();

   }
   public setRequired() {
   //this.form.controls['GOVERNATE'].setValidators([Validators.required]);
   }



  async onRemove( form:any) {
    await this.PRE_DELETE(form.value);
    //await this.KEY_DELREC();
     if (this.FORM_TRIGGER_FAILURE) 
       return;

    this.starServices.onRemove_form(form,this);
  }

  async  enterQuery (form : any){
    
    this.starServices.enterQuery_form ( form, this);

    await this.KEY_ENTQRY();
  }

    async callBackPost_Insert(NewVal:any) {
      if (this.paramConfig.DEBUG_FLAG) console.log("callBackPost_Insert:",  " NewVal:", NewVal)
      //this.commonCallStarNotify(NewVal);
      if (this.FORM_TRIGGER_FAILURE) 
      {
         this.starServices.endTrans(this, false);
         return;
      }
      this.Comp_Config = new componentConfigDef();
      this.Comp_Config.masterSaved = NewVal;
      this.Comp_Config.masterKeyArr =  [NewVal['ANIMATION_RANGE_ID']];
      this.Comp_Config.masterKeyNameArr =  ["ANIMATION_RANGE_ID"];
         
       await this.POST_INSERT(NewVal);
      if (this.FORM_TRIGGER_FAILURE) 
      {
         this.starServices.endTrans(this, false);
         return;
      }

      if (this.paramConfig.DEBUG_FLAG) console.log("testing  post POST_INSERT : ", this.FORM_TRIGGER_FAILURE)
      if (!this.FORM_TRIGGER_FAILURE) {
        // Fuad: emit already taking place in starlib service
         //this.saveCompletedOutput.emit(this.form.getRawValue());
      }
   }
   async callBackPost_Update( NewVal:any) {
      if (this.paramConfig.DEBUG_FLAG) console.log("callBackPost_Update:",  " NewVal:", NewVal);
      //this.commonCallStarNotify(NewVal);
      await this.POST_UPDATE(NewVal);
   }

   async callBackPost_Remove( NewVal:any) {
      if (this.paramConfig.DEBUG_FLAG) console.log("callBackPost_Remove:",  " NewVal:", NewVal);
      //this.commonCallStarNotify("");
      await this.POST_DELETE(NewVal);
   }
  
   async saveChanges(form: any) {
      this.FORM_TRIGGER_FAILURE = false;
      this.Body = [];
        
     


         this.form.markAllAsTouched();
   
          await this.WHEN_VALIDATE_RECORD(form.value);
         if (this.FORM_TRIGGER_FAILURE)
            return;

      //this.starServices.beginTrans();

      if (this.isNew == true) {
        //Add Key Fields
         for (let i=0;i< this.masterKeyArr.length;i++){
          console.log("NoValidData:check:", typeof form.value[this.masterKeyNameArr[i]]);
          if (typeof form.value[this.masterKeyNameArr[i]] != "undefined" 
            && (form.value[this.masterKeyNameArr[i]] == ""
            || form.value[this.masterKeyNameArr[i]] == null)){
            let object= {}
            object[this.masterKeyNameArr[i]] = this.masterKeyArr[i];
            form.patchValue(object);
            }
         }
         this.disableEmitSave = true;
          await this.PRE_INSERT(form.value);
         if (this.FORM_TRIGGER_FAILURE){
            this.starServices.endTrans(this, false);
            return;
         }

      }
      else {
       
             await this.PRE_UPDATE(form.value);
         if (this.FORM_TRIGGER_FAILURE){
            this.starServices.endTrans(this, false);
            return;
         }

      }
      if (this.form.valid == false && this.form.dirty == true){
         let invalid = this.starServices.getInvalidControls(this);
          this.FORM_TRIGGER_FAILURE = true;
          this.starServices.endTrans(this, false);
          return;
      }

     
      if (!this.FORM_TRIGGER_FAILURE) {
	        await this.KEY_COMMIT();
	      if (this.FORM_TRIGGER_FAILURE == true){
		this.starServices.endTrans(this, false);
		 return;
		}
         this.starServices.callGetSaveAttachemts("save","",this);
         this.starServices.callGetSaveWebCam("save","",this);
         let form1 = this.starServices.stringifyMultiSelectFields(this,form);
         this.starServices.saveChanges_form(form1, this);
      }

   }


  public goRecord ( target:any): void{
    this.starServices.goRecord ( target, this);
  }

public userLang = "EN" ; 
public lookupArrDef:any =[];
public setlookupArrDef(){
this.lookupArrDef =[	{"statment":"SELECT CODE, CODETEXT_LANG , PARTCODE FROM SOM_TABS_CODES WHERE CODENAME = \"EXPRESSION_RANGE\"  and LANGUAGE_NAME = '" + this.userLang + "' order by CODE ",
			"lkpArrName":"lkpArrEXPRESSION_RANGE"},
	{"statment":"SELECT CODE, CODETEXT_LANG, CODEVALUE_LANG FROM SOM_TABS_CODES WHERE CODENAME ='READ_FROM_TAG_MIN' and LANGUAGE_NAME = '" + this.userLang + "' order by CODETEXT_LANG",
			"lkpArrName":"lkpArrREAD_FROM_TAG_MIN"},
	{"statment":"SELECT CODE, CODETEXT_LANG, CODEVALUE_LANG FROM SOM_TABS_CODES WHERE CODENAME ='READ_FROM_TAG_MAX' and LANGUAGE_NAME = '" + this.userLang + "' order by CODETEXT_LANG",
			"lkpArrName":"lkpArrREAD_FROM_TAG_MAX"},
	{"statment":"SELECT CODE, CODETEXT_LANG , PARTCODE FROM SOM_TABS_CODES WHERE CODENAME = \"CENTER_OF_ROTATION\"  and LANGUAGE_NAME = '" + this.userLang + "' order by CODETEXT_LANG ",
			"lkpArrName":"lkpArrCENTER_OF_ROTATION"},
	{"statment":"SELECT CODE, CODETEXT_LANG , PARTCODE FROM SOM_TABS_CODES WHERE CODENAME = \"ANCHOR_WIDTH\"  and LANGUAGE_NAME = '" + this.userLang + "' order by CODE",
			"lkpArrName":"lkpArrANCHOR_WIDTH"},
	{"statment":"SELECT CODE, CODETEXT_LANG , PARTCODE FROM SOM_TABS_CODES WHERE CODENAME = \"ANCHOR_HEIGHT\"  and LANGUAGE_NAME = '" + this.userLang + "' order by CODETEXT_LANG ",
			"lkpArrName":"lkpArrANCHOR_HEIGHT"},
	{"statment":"SELECT CODE, CODETEXT_LANG , PARTCODE FROM SOM_TABS_CODES WHERE CODENAME = \"FILL_DIRECTION\"  and LANGUAGE_NAME = '" + this.userLang + "' order by CODE",
			"lkpArrName":"lkpArrFILL_DIRECTION"}];
 if (this.lookupArrDef.length > 0)
   this.starServices.fetchLookups(this, this.lookupArrDef);
}

public lkpArrEXPRESSION_RANGE = [];

public lkpArrREAD_FROM_TAG_MIN = [];

public lkpArrREAD_FROM_TAG_MAX = [];

public lkpArrCENTER_OF_ROTATION = [];

public lkpArrANCHOR_WIDTH = [];

public lkpArrANCHOR_HEIGHT = [];

public lkpArrFILL_DIRECTION = [];

public lkpArrGetEXPRESSION_RANGE(CODE: any): any {
var rec = this.lkpArrEXPRESSION_RANGE.find((x:any) => x.CODE === CODE);
return rec;
}

public lkpArrGetREAD_FROM_TAG_MIN(CODE: any): any {
var rec = this.lkpArrREAD_FROM_TAG_MIN.find((x:any) => x.CODE === CODE);
return rec;
}

public lkpArrGetREAD_FROM_TAG_MAX(CODE: any): any {
var rec = this.lkpArrREAD_FROM_TAG_MAX.find((x:any) => x.CODE === CODE);
return rec;
}

public lkpArrGetCENTER_OF_ROTATION(CODE: any): any {
var rec = this.lkpArrCENTER_OF_ROTATION.find((x:any) => x.CODE === CODE);
return rec;
}

public lkpArrGetANCHOR_WIDTH(CODE: any): any {
var rec = this.lkpArrANCHOR_WIDTH.find((x:any) => x.CODE === CODE);
return rec;
}

public lkpArrGetANCHOR_HEIGHT(CODE: any): any {
var rec = this.lkpArrANCHOR_HEIGHT.find((x:any) => x.CODE === CODE);
return rec;
}

public lkpArrGetFILL_DIRECTION(CODE: any): any {
var rec = this.lkpArrFILL_DIRECTION.find((x:any) => x.CODE === CODE);
return rec;
}

onChanges(): void {
this.form.get('ANIMATION_RANGE_ID').valueChanges.subscribe(val => {
});
this.form.get('ANIMATION_TYPE').valueChanges.subscribe(val => {
});
this.form.get('SHAPE_ID').valueChanges.subscribe(val => {
});
this.form.get('ROTATION_DEGREE_AT_MINIMUM').valueChanges.subscribe(val => {
});
this.form.get('ROTATION_DEGREE_AT_MAXIMUM').valueChanges.subscribe(val => {
});
this.form.get('USE_CONSTANT_MIN').valueChanges.subscribe(val => {
});
this.form.get('USE_CONSTANT_MAX').valueChanges.subscribe(val => {
});
this.form.get('CENTER_OF_ROTATION_VALUE').valueChanges.subscribe(val => {
});
}


public printScreen(){
  window.print();
}
  disableForm(){
    let controlNames = Object.keys(this.form.controls);
    //console.log("controlNames:", controlNames);
    controlNames.forEach(name => {
      this.form.get(name).disable();
      let id = "disable" + name;
      let status = this[id];     
      if (status !== '' && status == false)
        this.form.get(name).enable();
    });
  }
  disableFields(){
    let controlNames = Object.keys(this.form.controls);
     controlNames.forEach(name => {
      //console.log("disableFields name:", name);
      let id = "disable" + name;
      let status = this[id];     
       //console.log("disableFields id:", id, " status:", status);
      if (status == true)
        this.form.get(name).disable();
      else        
        this.form.get(name).enable();
    });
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
      if (this.paramConfig.DEBUG_FLAG) console.log("ScdAnimationRangeScdArdAnimationRangeForm ComponentConfig:", {...ComponentConfig});

      this.componentConfig = this.starServices.setComponentConfig(ComponentConfig, this.componentConfig);
      this.WHEN_NOTIFY(ComponentConfig);
      if (this.componentConfig.enabled == false) {
        this.disableForm();
      }
      if (ComponentConfig.isMaster == true)
        this.isMaster = true;
      if (ComponentConfig.isSearchScreen == true){
        this.isSearchScreen = true;
        this.isSearch = true;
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
          this.form.reset(this.formInitialValues);
          this.onNew(this.form);
          this.form.markAsDirty();
        }
      }
      if (ComponentConfig.masterSaved != null) {
        this.saveChanges(this.form);
        ComponentConfig.masterSaved = null;
      }
      if (ComponentConfig.masterParams != null) {
        this.masterParams = ComponentConfig.masterParams;
      }

      if (ComponentConfig.formattedWhere != null) {
        this.formattedWhere = ComponentConfig.formattedWhere;
        this.isSearch = true;
        let formGroup = createFormGroup(this.formInitialValues);
        this.executeQuery(formGroup);

      }
      if (ComponentConfig.masterReadCompleted != null) {
        this.isSearch = false;
        this.isChild = true;
        this.executeQuery(this.form.getRawValue())
      }
      if (ComponentConfig.clearComponent == true) {
        this.onCancel(this.form)
      }
      if ( ComponentConfig.isChild == true)
      {
          this.isChild = true;
      }
      if (ComponentConfig.languageChanged != null) {
        if (this.userLang != ComponentConfig.languageChanged) {
          this.userLang =  ComponentConfig.languageChanged;
          this.setlookupArrDef();
        }
      }
      if (typeof this.form != "undefined") {
            this.formValidationChangedOutput.emit(this.form.status == "DISABLED" ? true :this.form.valid)
            this.form.statusChanges.subscribe(() => {
              this.formValidationChangedOutput.emit(this.form.status == "DISABLED" ? true :this.form.valid)
            })
          }
      
    }

  }
  @Input() public set setComponentConfig_Input(ComponentConfig: componentConfigDef) {
    this.handleComponentConfig(ComponentConfig);


  }
  async WHEN_NOTIFY(ComponentConfig){
    if (ComponentConfig.title != null && this.animationType == "") {
    console.log("WWHEN_NOTIFY:ComponentConfig:RANGE:1:",
        ComponentConfig.title, "this.title:", this.title)
    this.animationType = ComponentConfig.title;
}
if (ComponentConfig.screenTitle != null) {
    console.log("WHEN_NOTIFY:ComponentConfig:RANGE:2:",
        ComponentConfig.screenTitle, "this.title:", this.title)
    this.animationType = ComponentConfig.screenTitle;
}

switch (this.animationType) {
    case 'Fill':
        this.visibleUSE_CONSTANT_MIN = false;
        this.visibleUSE_CONSTANT_MAX = false;
        this.visibleREAD_FROM_TAG_MIN = false;
        this.visibleREAD_FROM_TAG_MAX = false;
        this.visibleCENTER_OF_ROTATION = false;
        this.visibleCENTER_OF_ROTATION_VALUE = false;
        this.visibleANCHOR_WIDTH = false;
        this.visibleANCHOR_HEIGHT = false;
          break;
    case 'Rotation':
        this.visibleUSE_CONSTANT_MIN = false;
        this.visibleUSE_CONSTANT_MAX = false;
        this.visibleREAD_FROM_TAG_MIN = false;
        this.visibleREAD_FROM_TAG_MAX = false;
        this.visibleANCHOR_WIDTH = false;
        this.visibleANCHOR_HEIGHT = false;
        this.visibleFILL_DIRECTION = false;
        this.visibleINSIDE_ONLY = false;
        break;
    case 'Width':
        this.visibleUSE_CONSTANT_MIN = false;
        this.visibleUSE_CONSTANT_MAX = false;
        this.visibleREAD_FROM_TAG_MIN = false;
        this.visibleREAD_FROM_TAG_MAX = false;
        this.visibleCENTER_OF_ROTATION = false;
        this.visibleCENTER_OF_ROTATION_VALUE = false;
        this.visibleANCHOR_HEIGHT = false;
        this.visibleFILL_DIRECTION = false;
        this.visibleINSIDE_ONLY = false;
        break;
    case 'Height':
        this.visibleUSE_CONSTANT_MIN = false;
        this.visibleUSE_CONSTANT_MAX = false;
        this.visibleREAD_FROM_TAG_MIN = false;
        this.visibleREAD_FROM_TAG_MAX = false;
        this.visibleCENTER_OF_ROTATION = false;
        this.visibleCENTER_OF_ROTATION_VALUE = false;
        this.visibleANCHOR_WIDTH = false;
        this.visibleFILL_DIRECTION = false;
        this.visibleINSIDE_ONLY = false;
        break;
    case 'Hyperlink':
    case 'Horizontal Position':
    case 'Vertical Position':
    case 'Horizontal Slider':
    case 'Vertical Slider':
        this.visibleUSE_CONSTANT_MIN = false;
        this.visibleUSE_CONSTANT_MAX = false;
        this.visibleREAD_FROM_TAG_MIN = false;
        this.visibleREAD_FROM_TAG_MAX = false;
        this.visibleCENTER_OF_ROTATION = false;
        this.visibleCENTER_OF_ROTATION_VALUE = false;
        this.visibleANCHOR_WIDTH = false;
        this.visibleANCHOR_HEIGHT = false;
        this.visibleFILL_DIRECTION = false;
        this.visibleINSIDE_ONLY = false;

        break;

    default:
        break;
}
  }
  async WHEN_NEW_FORM_INSTANCE(){
    	// if (!this.isChild){
	// 	this.executeQuery(this.form.value);
	// }

    
  }
  async WHEN_CREATE_RECORD(){
    

  }
   KEY_ENTQRY(){
    

  }
   KEY_DELREC(){
    

  }
   async WHEN_VALIDATE_RECORD(formGroup){
    

  }
  async  PRE_UPDATE(formGroup){

  }
  async  POST_UPDATE(formGroup){
    
    
  }
  async KEY_COMMIT(){
   

}
async ON_CHANGE(){
  function norm(v: any): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "number") {
    // treat NaN consistently
    if (Number.isNaN(v)) return "NaN";
    return String(v);
  }
  if (typeof v === "boolean") return String(v);   // "true"/"false"
  if (typeof v === "string") return v.trim();     // drop stray whitespace
  // objects/arrays: fall back to JSON so two different objects don't collapse
  try { return JSON.stringify(v); } catch { return String(v); }
}

function flatEqual(a: any, b: any): boolean {
  const ak = Object.keys(a ?? {}), bk = Object.keys(b ?? {});
  if (ak.length !== bk.length) return false;
  return ak.every(k =>
    Object.prototype.hasOwnProperty.call(b, k) &&
    norm(a[k]) === norm(b[k])
  );
}
    if (this.form.dirty == true){
    
    const equal = flatEqual(this.form.value, this.originalData);
    console.log("on_change:", equal,  this.form.value,this.originalData)
    let masterParams ={
      data:{
      action : "onChange",
      equal : equal,
      ANIMATION_TYPE : this.animationType,
      }
    }
    this.children = ['app-scd-adg-animations'];
    this.commonCallStarNotify(masterParams);
    
  }
}
 async ON_CLICK(formGroup){
     

}
  async  PRE_INSERT(formGroup){
    
    
  }
  async  POST_INSERT(formGroup){
    
   
  }
  async  PRE_QUERY (formGroup){
    const existingIndex = this.masterKeyNameArr.findIndex(w => w === "ANIMATION_TYPE");
console.log("WHEN_NOTIFY:PRE_QUERY:animation:existingIndex:", existingIndex);
if (existingIndex !== -1) {

    console.log("WHEN_NOTIFY:PRE_QUERY:animation:formGroup:",
        this.animationType, this.masterKeyArr, this.masterKeyNameArr, formGroup);
    let animationType = this.masterKeyArr[existingIndex];
    console.log("WHEN_NOTIFY:PRE_QUERY:animation:animationType:RANGE", 
    animationType, this.animationType,
        this.masterKeyArr, this.masterKeyNameArr)
    if (animationType != this.animationType) {
        this.FORM_TRIGGER_FAILURE = true;
        console.log("WHEN_NOTIFY:PRE_QUERY:animation:animationType:RANGE:Found Not:", 
    animationType, this.animationType,
        this.masterKeyArr, this.masterKeyNameArr)
    }
    else{
        this.FORM_TRIGGER_FAILURE = false;
    console.log("WHEN_NOTIFY:PRE_QUERY:animation:animationType:RANGE:Found:", 
    animationType, this.animationType,
        this.masterKeyArr, this.masterKeyNameArr)
    }
}
   
  }
  async  POST_QUERY(formGroup){
    
this.originalData = this.form.value;


    
  }
  async  PRE_DELETE(formGroup:any){
    

  }
  async POST_DELETE(formGroup:any){
    

  }



async WHEN_VALIDATE_ITEM_ANIMATION_RANGE_ID(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ANIMATION_RANGE_ID'] != "undefined" ) 
      this.form.controls['ANIMATION_RANGE_ID'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ANIMATION_RANGE_ID'] != "undefined" ) 
     this.form.get('ANIMATION_RANGE_ID').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ANIMATION_RANGE_ID(event){

}

async WHEN_VALIDATE_ITEM_ANIMATION_TYPE(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ANIMATION_TYPE'] != "undefined" ) 
      this.form.controls['ANIMATION_TYPE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ANIMATION_TYPE'] != "undefined" ) 
     this.form.get('ANIMATION_TYPE').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ANIMATION_TYPE(event){

}

async WHEN_VALIDATE_ITEM_SHAPE_ID(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['SHAPE_ID'] != "undefined" ) 
      this.form.controls['SHAPE_ID'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['SHAPE_ID'] != "undefined" ) 
     this.form.get('SHAPE_ID').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_SHAPE_ID(event){

}

async WHEN_VALIDATE_ITEM_EXPRESSION_RANGE(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['EXPRESSION_RANGE'] != "undefined" ) 
      this.form.controls['EXPRESSION_RANGE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['EXPRESSION_RANGE'] != "undefined" ) 
     this.form.get('EXPRESSION_RANGE').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_EXPRESSION_RANGE(event){

}

async WHEN_VALIDATE_ITEM_ROTATION_DEGREE_AT_MINIMUM(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ROTATION_DEGREE_AT_MINIMUM'] != "undefined" ) 
      this.form.controls['ROTATION_DEGREE_AT_MINIMUM'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ROTATION_DEGREE_AT_MINIMUM'] != "undefined" ) 
     this.form.get('ROTATION_DEGREE_AT_MINIMUM').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ROTATION_DEGREE_AT_MINIMUM(event){

}

async WHEN_VALIDATE_ITEM_ROTATION_DEGREE_AT_MAXIMUM(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ROTATION_DEGREE_AT_MAXIMUM'] != "undefined" ) 
      this.form.controls['ROTATION_DEGREE_AT_MAXIMUM'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ROTATION_DEGREE_AT_MAXIMUM'] != "undefined" ) 
     this.form.get('ROTATION_DEGREE_AT_MAXIMUM').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ROTATION_DEGREE_AT_MAXIMUM(event){

}

async WHEN_VALIDATE_ITEM_USE_CONSTANT_MIN(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['USE_CONSTANT_MIN'] != "undefined" ) 
      this.form.controls['USE_CONSTANT_MIN'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['USE_CONSTANT_MIN'] != "undefined" ) 
     this.form.get('USE_CONSTANT_MIN').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_USE_CONSTANT_MIN(event){

}

async WHEN_VALIDATE_ITEM_USE_CONSTANT_MAX(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['USE_CONSTANT_MAX'] != "undefined" ) 
      this.form.controls['USE_CONSTANT_MAX'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['USE_CONSTANT_MAX'] != "undefined" ) 
     this.form.get('USE_CONSTANT_MAX').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_USE_CONSTANT_MAX(event){

}

async WHEN_VALIDATE_ITEM_READ_FROM_TAG_MIN(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['READ_FROM_TAG_MIN'] != "undefined" ) 
      this.form.controls['READ_FROM_TAG_MIN'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['READ_FROM_TAG_MIN'] != "undefined" ) 
     this.form.get('READ_FROM_TAG_MIN').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_READ_FROM_TAG_MIN(event){

}

async WHEN_VALIDATE_ITEM_READ_FROM_TAG_MAX(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['READ_FROM_TAG_MAX'] != "undefined" ) 
      this.form.controls['READ_FROM_TAG_MAX'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['READ_FROM_TAG_MAX'] != "undefined" ) 
     this.form.get('READ_FROM_TAG_MAX').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_READ_FROM_TAG_MAX(event){

}

async WHEN_VALIDATE_ITEM_CENTER_OF_ROTATION(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['CENTER_OF_ROTATION'] != "undefined" ) 
      this.form.controls['CENTER_OF_ROTATION'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['CENTER_OF_ROTATION'] != "undefined" ) 
     this.form.get('CENTER_OF_ROTATION').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_CENTER_OF_ROTATION(event){

}

async WHEN_VALIDATE_ITEM_CENTER_OF_ROTATION_VALUE(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['CENTER_OF_ROTATION_VALUE'] != "undefined" ) 
      this.form.controls['CENTER_OF_ROTATION_VALUE'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['CENTER_OF_ROTATION_VALUE'] != "undefined" ) 
     this.form.get('CENTER_OF_ROTATION_VALUE').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_CENTER_OF_ROTATION_VALUE(event){

}

async WHEN_VALIDATE_ITEM_ANCHOR_WIDTH(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ANCHOR_WIDTH'] != "undefined" ) 
      this.form.controls['ANCHOR_WIDTH'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ANCHOR_WIDTH'] != "undefined" ) 
     this.form.get('ANCHOR_WIDTH').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ANCHOR_WIDTH(event){

}

async WHEN_VALIDATE_ITEM_ANCHOR_HEIGHT(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['ANCHOR_HEIGHT'] != "undefined" ) 
      this.form.controls['ANCHOR_HEIGHT'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['ANCHOR_HEIGHT'] != "undefined" ) 
     this.form.get('ANCHOR_HEIGHT').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_ANCHOR_HEIGHT(event){

}

async WHEN_VALIDATE_ITEM_FILL_DIRECTION(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['FILL_DIRECTION'] != "undefined" ) 
      this.form.controls['FILL_DIRECTION'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['FILL_DIRECTION'] != "undefined" ) 
     this.form.get('FILL_DIRECTION').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_FILL_DIRECTION(event){

}

async WHEN_VALIDATE_ITEM_INSIDE_ONLY(value) {

 this.FORM_TRIGGER_FAILURE = false ; 
 if (typeof this.form.controls['INSIDE_ONLY'] != "undefined" ) 
      this.form.controls['INSIDE_ONLY'].setErrors({invalid: true}); 
 // Code goes here 
 

 if ( this.FORM_TRIGGER_FAILURE == true) 
 return; 
 
 if (typeof this.form.controls['INSIDE_ONLY'] != "undefined" ) 
     this.form.get('INSIDE_ONLY').updateValueAndValidity();
 this.form.updateValueAndValidity(); 
 }

 async ON_CLICK_INSIDE_ONLY(event){

}
 
 async onChange_ANIMATION_RANGE_ID(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ANIMATION_RANGE_ID(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_ANIMATION_TYPE(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ANIMATION_TYPE(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_SHAPE_ID(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_SHAPE_ID(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_EXPRESSION_RANGE(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_EXPRESSION_RANGE(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_ROTATION_DEGREE_AT_MINIMUM(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ROTATION_DEGREE_AT_MINIMUM(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_ROTATION_DEGREE_AT_MAXIMUM(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ROTATION_DEGREE_AT_MAXIMUM(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_USE_CONSTANT_MIN(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_USE_CONSTANT_MIN(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_USE_CONSTANT_MAX(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_USE_CONSTANT_MAX(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onValueChange_READ_FROM_TAG_MIN(value) { 
  this.FORM_TRIGGER_FAILURE = false;	
 await this.WHEN_VALIDATE_ITEM_READ_FROM_TAG_MIN(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
  } 
 async onValueChange_READ_FROM_TAG_MAX(value) { 
  this.FORM_TRIGGER_FAILURE = false;	
 await this.WHEN_VALIDATE_ITEM_READ_FROM_TAG_MAX(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
  } 
 async onChange_CENTER_OF_ROTATION(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_CENTER_OF_ROTATION(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_CENTER_OF_ROTATION_VALUE(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_CENTER_OF_ROTATION_VALUE(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_ANCHOR_WIDTH(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ANCHOR_WIDTH(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_ANCHOR_HEIGHT(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_ANCHOR_HEIGHT(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_FILL_DIRECTION(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_FILL_DIRECTION(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 } 
 async onChange_INSIDE_ONLY(event:any) { 
 var value = event.target.value; 
 if ((value == null) || (value == '')) 	
 	return;  
    this.FORM_TRIGGER_FAILURE = false;	
 await   this.WHEN_VALIDATE_ITEM_INSIDE_ONLY(value); if ( this.FORM_TRIGGER_FAILURE) return; 
 this.formValidationChangedOutput.emit(this.form.valid); 
  
 }
public animationType ="";
public originalData;
// For Adding new CODE
  public  grid_som_tabs_codes={};
  public SOM_TABS_CODESConfig!: componentConfigDef;
  public filterCode!: string;
  public showCodeDetails:boolean=false;

// For Attachments and images and svg
public myFiles = [[]];
public filesDeleted = [[]];
public img_gallery = [[]];
public DSP_UPLOADConfig!: componentConfigDef;
public DSP_WEBCAMConfig!: componentConfigDef;
public att_arr = [];
public img_arr = [];
public multiselect_arr = [];
public multiselect_tree_arr = [];
public AttDwnUrl = "";
public uploadimage = false;
public showIcon=true;
public svg_arr = [];
public svg_data = [];



public update_svgicons(formGroup){
  this.showIcon = false;
    for (let i = 0; i < this.svg_arr.length; i++) {
      if (typeof this.form['kendoui_content'] == "undefined")
        this.starServices.convertSvgToKendoSVGIcon (this, formGroup[this.svg_arr[i]], formGroup.svg_name,this.svg_arr[i])
      else
        this.starServices.convertSvgToKendoIcon(this, formGroup[this.svg_arr[i]], formGroup.svg_name,this.svg_arr[i])

      
    }
    
    setTimeout(() => {
      this.showIcon = true;
    });
}
 public async att_img_saveFormCompleted(field_id){
  console.log("att_img_saveFormCompleted:",  field_id, this.form.getRawValue()[field_id])
  let routine = "WHEN_VALIDATE_ITEM_" + field_id;
  await   this[routine](this.form.getRawValue()[field_id]);
}
public getAttWrapper(field){
  
  //console.log("getAtt_data: inside getAttWrapper:field:", field)
   // console.log("getAtt_data: inside getAttWrapper:field:", field, "form.get:", 
     // this.form.get(field).value)
      
  //console.log("getAtt_data:this.form:",this.form, this.form.getRawValue()[field]);
  let val = this.form.getRawValue()[field];
  //console.log("getAtt_data: inside getAttWrapper:field:", field, val)
  let retVal = this.starServices.att_img_getAtt(val,this);
  return retVal;
}

}


