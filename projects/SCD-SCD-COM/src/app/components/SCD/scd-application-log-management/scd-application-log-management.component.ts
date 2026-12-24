import { Component, OnInit,Input, Output, EventEmitter } from '@angular/core';
import { componentConfigDef} from '@modeldir/model';
import { BreakpointObserver, Breakpoints, BreakpointState } from '@angular/cdk/layout';
import { starServices } from 'starlib';
import { StarNotifyService } from '../../../services/starnotification.service';
import { TabAlignment } from '@progress/kendo-angular-layout';
 import { SelectEvent, TabCloseEvent } from '@progress/kendo-angular-layout';
declare function getParamConfig():any;
@Component({
  selector: 'app-scd-application-log-management',
  templateUrl: './scd-application-log-management.component.html',
  styleUrls: ['./scd-application-log-management.component.scss'],
  standalone: false
})
export class ScdApplicationLogManagementComponent implements OnInit {
  public componentConfig: componentConfigDef;
  public paramConfig;  
  public routineAuth = 'ScdApplicationLogManagement';
  public compSelector = 'app-scd-application-log-management';
  public title =  '';
  public isPhonePortrait = false;
  public customerFacing = false;
  public isSearchScreen = false;
  public routineName = "ScdApplicationLogManagement";
  public alignment: TabAlignment = 'start';
  public gap: any = {
  	rows: 2,
  	columns: 2,
    };
  constructor(public responsive: BreakpointObserver, private starNotify: StarNotifyService, public starServices: starServices) {
    this.title =  this.starServices.getNLS([],"SCD_application_log_management.SCD_application_log_management.component_title","Application Log Management");
    this.componentConfig = new componentConfigDef();
    this.paramConfig = getParamConfig();
}
 @Output() setComponentConfig_Output: EventEmitter<any> = new EventEmitter();
 @Input() public set detail_Input(form: any) { 
  }
public ngAfterViewInit() {
  this.starServices.setRTL();
 }
  ngOnInit(): void {
    this.starServices.actOnParamConfig(this, this.routineName );
    //	this.pre_form();
	//this.when_window_activated();
	//this.when_new_form_instance();
 
    this.WHEN_NEW_FORM_INSTANCE();
    this.initComponents();
  }

  async WHEN_NEW_FORM_INSTANCE(){
	   }
  public onSelect(e: SelectEvent): void { 
	  }
  async initComponents(){
    await this.starServices.sleep(200);
    // to stop initial loading remove [executeQueryInput]="form_dsp_template"  from this (parent) html file
   this.scd_alm_application_log_management0_0Config = new componentConfigDef();
   this.scd_alm_application_log_management0_0Config.showToolBar = !this.visibleOK_BTNS; 
   this.scd_alm_application_log_management0_0Config.screenTitle = this.comp_title_1; 
   this.scd_lt_log_triggers1_1Config = new componentConfigDef();
   this.scd_lt_log_triggers1_1Config.showToolBar = !this.visibleOK_BTNS; 
   this.scd_lt_log_triggers1_1Config.screenTitle = this.comp_title_2; 
   this.scd_tags_in_model2_2Config = new componentConfigDef();
   this.scd_tags_in_model2_2Config.showToolBar = !this.visibleOK_BTNS; 
   this.scd_tags_in_model2_2Config.screenTitle = this.comp_title_3; 
  }
  public  scd_alm_application_log_management0_0Config : componentConfigDef;
  public  hide_comp_1 = false;
  public  comp_title_1 = "Log Management";
  public  scd_lt_log_triggers1_1Config : componentConfigDef;
  public  hide_comp_2 = false;
  public  comp_title_2 = "Log Triggers";
  public  scd_tags_in_model2_2Config : componentConfigDef;
  public  hide_comp_3 = false;
  public  comp_title_3 = "Tags in Model";
  public onComponentConfig_Output(ComponentConfig) 
{
    this.setComponentConfig_Output.emit(ComponentConfig);
}
  @Input() public set setComponentConfig_Input(ComponentConfig: componentConfigDef) {
    this.handleComponentConfig(ComponentConfig);
    } 
    public handleComponentConfig(ComponentConfig:any) {
    if (this.paramConfig.DEBUG_FLAG) console.log("ComponentConfig:ScdApplicationLogManagementComponent:",ComponentConfig);
    if (typeof ComponentConfig !== "undefined"){
       this.componentConfig = this.starServices.setComponentConfig(ComponentConfig, this.componentConfig  );
       if (ComponentConfig.languageChanged != null) { 
           setTimeout(() => {
             this.scd_lt_log_triggers1_1Config = new componentConfigDef();
             this.scd_lt_log_triggers1_1Config.languageChanged = ComponentConfig.languageChanged;
            // this.scd_lt_log_triggers2Config.title = this.starServices.getNLS([],"SCD_application_log_management.SCD_application_log_management.compsTitleID","");
             this.scd_tags_in_model2_2Config = new componentConfigDef();
             this.scd_tags_in_model2_2Config.languageChanged = ComponentConfig.languageChanged;
            // this.scd_tags_in_model3Config.title = this.starServices.getNLS([],"SCD_application_log_management.SCD_application_log_management.compsTitleID","");
           }, 400);
       }
  
       this.scd_alm_application_log_management0_0Config = new componentConfigDef();
       this.scd_lt_log_triggers1_1Config = new componentConfigDef();
       this.scd_tags_in_model2_2Config = new componentConfigDef();
       if (ComponentConfig.masterParams != null) {
              this.scd_alm_application_log_management0_0Config.masterParams = ComponentConfig.masterParams;
              this.scd_lt_log_triggers1_1Config.masterParams = ComponentConfig.masterParams;
              this.scd_tags_in_model2_2Config.masterParams = ComponentConfig.masterParams;
   		
       }
      if (ComponentConfig.masterSaved != null)
      {
       this.scd_alm_application_log_management0_0Config.masterSaved = ComponentConfig.masterSaved;
       this.scd_lt_log_triggers1_1Config.masterSaved = ComponentConfig.masterSaved;
       this.scd_tags_in_model2_2Config.masterSaved = ComponentConfig.masterSaved;
      }
      if (ComponentConfig.newRec != null)
      {
       this.scd_alm_application_log_management0_0Config.newRec = ComponentConfig.newRec;
       this.scd_lt_log_triggers1_1Config.newRec = ComponentConfig.newRec;
       this.scd_tags_in_model2_2Config.newRec = ComponentConfig.newRec;
      }
      if (ComponentConfig.showToolBar != null)
      {
       this.scd_alm_application_log_management0_0Config.showToolBar = ComponentConfig.showToolBar;
       this.scd_lt_log_triggers1_1Config.showToolBar = ComponentConfig.showToolBar;
       this.scd_tags_in_model2_2Config.showToolBar = ComponentConfig.showToolBar;
      }
      if (ComponentConfig.clearScreen != null)
      {
       this.scd_alm_application_log_management0_0Config.clearScreen = ComponentConfig.clearScreen;
       this.scd_lt_log_triggers1_1Config.clearScreen = ComponentConfig.clearScreen;
       this.scd_tags_in_model2_2Config.clearScreen = ComponentConfig.clearScreen;
	   }
      if ((ComponentConfig.masterKeyArr != null) && (ComponentConfig.masterKeyNameArr != null) )
      {
       if ((ComponentConfig.masterKeyArr.length != 0) && (ComponentConfig.masterKeyNameArr.length != 0) )
       {
         this.scd_alm_application_log_management0_0Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.scd_alm_application_log_management0_0Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.scd_alm_application_log_management0_0Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.scd_lt_log_triggers1_1Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.scd_lt_log_triggers1_1Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.scd_lt_log_triggers1_1Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
         this.scd_tags_in_model2_2Config.masterKeyArr = ComponentConfig.masterKeyArr;
         this.scd_tags_in_model2_2Config.masterKeyNameArr = ComponentConfig.masterKeyNameArr;
         if (ComponentConfig.masterReadCompleted != null) 
         {
             this.scd_tags_in_model2_2Config.masterReadCompleted = ComponentConfig.masterReadCompleted;
          }
       }
      }
    }
  }
 
	public ON_CLICK_OK(event){
    console.log('ON_CLICK_OK: Called');
		this.componentConfig = new componentConfigDef(); 
		this.componentConfig.masterSaved = true;
		this.handleComponentConfig(this.componentConfig); 
    ///
    setTimeout(() => {
      const config = new componentConfigDef();
      config.parentClose = true;  // Should be Close
      // Emit through setComponentConfig_Output
      this.setComponentConfig_Output.emit(config);
     }, 300);
    
	}
	
	public ON_CLICK_CANCEL(event: any): void {
  console.log('ON_CLICK_CANCEL: Called');
  
  // Create a new componentConfig with parentClose = true
  const config = new componentConfigDef();
  config.parentClose = true;
  config.eventFrom = this.compSelector;
  config.eventTo = ['any'];
  
  // Emit through setComponentConfig_Output
  this.setComponentConfig_Output.emit(config);
  
  console.log('ON_CLICK_CANCEL: parentClose emitted to parent');
}
	public  help_1Config : componentConfigDef;
  	public helpOpened = false;
	public ON_CLICK_HELP(event){
    	this.helpOpened = true;
	}
	public visibleOK_BTNS = true;
	
  }
